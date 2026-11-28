const mongoose = require('mongoose');
const { cleanJson } = require('./plugins');

// enrollment connects a student to a course
// it saves the ids, not copies of the student/course
const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
  },
  { timestamps: true }
);

// a student can only be in the same course once
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
// makes finding students in a course faster
enrollmentSchema.index({ course: 1 });

cleanJson(enrollmentSchema);

module.exports = mongoose.model('Enrollment', enrollmentSchema);
