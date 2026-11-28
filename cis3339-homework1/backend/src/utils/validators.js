// regex rules for checking input

// letters, numbers and dashes
const STUDENT_ID = /^[A-Za-z0-9-]{1,20}$/;
// phone like 555-1234 or (713) 555-1234
const PHONE = /^\+?[0-9 ()-]{7,20}$/;
// 5 digit zip or zip+4
const ZIP = /^\d{5}(-\d{4})?$/;
// course id like CIS 3339
const COURSE_ID = /^[A-Z]{2,5} ?\d{4}[A-Z]?$/;

// make course ids the same format (uppercase, one space)
function normalizeCourseId(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

// escape special characters so search text is safe to use in a regex
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { STUDENT_ID, PHONE, ZIP, COURSE_ID, normalizeCourseId, escapeRegex };
