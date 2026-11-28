const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const HttpError = require('../utils/httpError');
const { normalizeCourseId } = require('../utils/validators');

const router = express.Router();

// get all enrollments with student and course info
router.get('/', async (_req, res) => {
  const enrollments = await Enrollment.find()
    .populate('student')
    .populate('course')
    .sort({ createdAt: -1 });
  res.json(enrollments.filter((e) => e.student && e.course));
});

// enroll a student in a course
router.post('/', async (req, res) => {
  const { studentId, courseId } = req.body ?? {};

  // both are required
  const details = {};
  if (!studentId) details.studentId = 'Select a student';
  if (!courseId) details.courseId = 'Select a course';
  if (Object.keys(details).length) {
    throw new HttpError(400, 'Select both a student and a course.', details);
  }

  // make sure the student and course exist
  const [student, course] = await Promise.all([
    Student.findOne({ studentId: String(studentId).trim() }),
    Course.findOne({ courseId: normalizeCourseId(courseId) }),
  ]);
  if (!student) throw new HttpError(404, `No student found with ID ${studentId}.`);
  if (!course) throw new HttpError(404, `No course found with ID ${normalizeCourseId(courseId)}.`);

  // check if already enrolled
  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}.`);
  }

  // save the enrollment
  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  await enrollment.populate(['student', 'course']);

  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}.`,
    enrollment,
  });
});

// remove one enrollment
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new HttpError(400, 'Invalid enrollment ID.');
  }
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found.');
  res.json({ message: 'Enrollment removed.', enrollment });
});

module.exports = router;
