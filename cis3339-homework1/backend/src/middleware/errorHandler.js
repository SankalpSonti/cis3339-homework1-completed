const mongoose = require('mongoose');
const HttpError = require('../utils/httpError');

const FIELD_LABELS = {
  studentId: 'student ID',
  courseId: 'course ID',
  student: 'student',
  course: 'course',
};

// handles all errors and sends back json like { error: "...", details: {...} }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  // errors we threw ourselves (404, 409, etc)
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }

  // schema validation failed (missing or bad fields)
  if (err instanceof mongoose.Error.ValidationError) {
    const details = {};
    for (const [field, fieldErr] of Object.entries(err.errors)) {
      details[field] = fieldErr.message;
    }
    return res.status(400).json({ error: 'Please fix the highlighted fields.', details });
  }

  // wrong data type (like a bad id)
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }

  // duplicate key error from a unique index
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    const message =
      field === 'student' || field === 'course'
        ? 'This student is already enrolled in this course.'
        : `A record with this ${FIELD_LABELS[field] || field || 'value'} already exists.`;
    return res.status(409).json({ error: message });
  }

  // request body was not valid json
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }

  // database is down
  if (
    err instanceof mongoose.Error.MongooseServerSelectionError ||
    (err && ['MongoNetworkError', 'MongoServerSelectionError', 'MongoNotConnectedError'].includes(err.name))
  ) {
    return res.status(503).json({ error: 'The database is unavailable. Please try again shortly.' });
  }

  // anything else
  console.error('Unexpected error:', err);
  return res.status(500).json({ error: 'Something went wrong on the server.' });
}

module.exports = errorHandler;
