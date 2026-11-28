const mongoose = require('mongoose');
const { COURSE_ID, normalizeCourseId } = require('../utils/validators');
const { cleanJson } = require('./plugins');

// course schema
const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      // turns "cis 3339" into "CIS 3339" before saving
      set: normalizeCourseId,
      match: [COURSE_ID, 'Course ID must look like "CIS 3339"'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer'],
    },
  },
  { timestamps: true }
);

// no two courses can have the same id
courseSchema.index({ courseId: 1 }, { unique: true });

cleanJson(courseSchema);

module.exports = mongoose.model('Course', courseSchema);
