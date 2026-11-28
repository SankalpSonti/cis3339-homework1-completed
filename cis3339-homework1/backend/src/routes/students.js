const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const HttpError = require('../utils/httpError');
const { escapeRegex } = require('../utils/validators');

const router = express.Router();

// find a student by id or throw 404
async function findStudentOr404(studentId) {
  const student = await Student.findOne({ studentId: String(studentId).trim() });
  if (!student) throw new HttpError(404, `No student found with ID ${studentId}.`);
  return student;
}

// get all students, or search with ?q=
router.get('/', async (req, res) => {
  const q = String(req.query.q ?? '').trim();
  // search name (not case sensitive) or exact student id
  const filter = q
    ? { $or: [{ name: new RegExp(escapeRegex(q), 'i') }, { studentId: q }] }
    : {};
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 });
  res.json(students);
});

// get one student
router.get('/:studentId', async (req, res) => {
  res.json(await findStudentOr404(req.params.studentId));
});

// add a student
router.post('/', async (req, res) => {
  const { name, studentId, phone, zip } = req.body ?? {};

  // check if the id is already taken
  if (studentId && (await Student.exists({ studentId: String(studentId).trim() }))) {
    throw new HttpError(409, `A student with ID ${studentId} already exists.`, {
      studentId: 'This student ID is already in use',
    });
  }

  // save the student (mongoose checks the fields)
  const student = await Student.create({ name, studentId, phone, zip });
  res.status(201).json({ message: 'Student added.', student });
});

// delete a student and their enrollments
router.delete('/:studentId', async (req, res) => {
  const student = await findStudentOr404(req.params.studentId);

  // delete enrollments first, then the student
  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();

  res.json({ message: 'Student deleted.', student, removedEnrollments: deletedCount });
});

module.exports = router;
