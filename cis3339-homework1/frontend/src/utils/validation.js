// form checks (same rules as the backend)

const STUDENT_ID = /^[A-Za-z0-9-]{1,20}$/;
const PHONE = /^\+?[0-9 ()-]{7,20}$/;
const ZIP = /^\d{5}(-\d{4})?$/;
const COURSE_ID = /^[A-Z]{2,5} ?\d{4}[A-Z]?$/;

// uppercase and one space, like CIS 3339
export function normalizeCourseId(value) {
  return String(value ?? '').trim().toUpperCase().replace(/\s+/g, ' ');
}

// returns an object of errors for the student form
export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';
  if (!studentId.trim()) errors.studentId = 'Student ID is required';
  else if (!STUDENT_ID.test(studentId.trim())) errors.studentId = 'Use letters, numbers, and dashes only';
  if (!phone.trim()) errors.phone = 'Phone number is required';
  else if (!PHONE.test(phone.trim())) errors.phone = 'Enter a valid phone number, e.g. 555-1234';
  if (!zip.trim()) errors.zip = 'ZIP code is required';
  else if (!ZIP.test(zip.trim())) errors.zip = 'ZIP code must be 5 digits (or ZIP+4)';
  return errors;
}

// returns an object of errors for the course form
export function validateCourse({ courseId, name }) {
  const errors = {};
  const id = normalizeCourseId(courseId);
  if (!id) errors.courseId = 'Course ID is required';
  else if (!COURSE_ID.test(id)) errors.courseId = 'Use a format like "CIS 3339"';
  if (!name.trim()) errors.name = 'Course name is required';
  return errors;
}
