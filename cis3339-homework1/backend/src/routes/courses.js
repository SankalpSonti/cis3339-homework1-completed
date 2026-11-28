const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const HttpError = require('../utils/httpError');
const { normalizeCourseId } = require('../utils/validators');

const router = express.Router();

// find a course by id or throw 404
async function findCourseOr404(courseId) {
  const normalized = normalizeCourseId(courseId);
  const course = await Course.findOne({ courseId: normalized });
  if (!course) throw new HttpError(404, `No course found with ID ${normalized}.`);
  return course;
}

// get all courses
router.get('/', async (_req, res) => {
  res.json(await Course.find().sort({ courseId: 1 }));
});

// add a course
router.post('/', async (req, res) => {
  const { courseId, name } = req.body ?? {};

  // check if the course id is already taken
  if (courseId && (await Course.exists({ courseId: normalizeCourseId(courseId) }))) {
    throw new HttpError(409, `Course ${normalizeCourseId(courseId)} already exists.`, {
      courseId: 'This course ID is already in use',
    });
  }

  const course = await Course.create({ courseId, name });
  res.status(201).json({ message: 'Course added.', course });
});

// get all students in a course
router.get('/:courseId/students', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);

  // populate fills in the student info from the student id
  const enrollments = await Enrollment.find({ course: course._id }).populate('student');

  const students = enrollments
    .filter((e) => e.student) // skip if student is missing
    .map((e) => ({
      ...e.student.toJSON(),
      enrollmentId: String(e._id),
      enrolledAt: e.createdAt,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  res.json({ course, students });
});

// delete a course and its enrollments
router.delete('/:courseId', async (req, res) => {
  const course = await findCourseOr404(req.params.courseId);

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.json({ message: 'Course deleted.', course, removedEnrollments: deletedCount });
});

module.exports = router;
