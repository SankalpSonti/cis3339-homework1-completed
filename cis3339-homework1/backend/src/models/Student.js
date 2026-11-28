const mongoose = require('mongoose');
const { STUDENT_ID, PHONE, ZIP } = require('../utils/validators');
const { cleanJson } = require('./plugins');

// student schema
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    // school id like 1001 (not the mongo _id)
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      match: [STUDENT_ID, 'Student ID may contain only letters, numbers, and dashes'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [PHONE, 'Enter a valid phone number, e.g. 555-1234'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [ZIP, 'ZIP code must be 5 digits (or ZIP+4)'],
    },
  },
  { timestamps: true }
);

// no two students can have the same id
studentSchema.index({ studentId: 1 }, { unique: true });
// makes searching by name faster
studentSchema.index({ name: 1 });

cleanJson(studentSchema);

module.exports = mongoose.model('Student', studentSchema);
