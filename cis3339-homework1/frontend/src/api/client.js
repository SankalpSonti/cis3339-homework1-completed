// all the api calls to the backend

// error with a status code and field errors
export class ApiError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.status = status;
    this.details = details || {};
  }
}

// sends a request and returns the json, or throws an ApiError
async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // server is not running
    throw new ApiError(0, 'Cannot reach the server. Check that it is running.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error || `Request failed (${response.status}).`,
      data?.details
    );
  }
  return data;
}

const enc = encodeURIComponent;

export const api = {
  // Students
  listStudents: () => request('GET', '/students'),
  searchStudents: (q) => request('GET', `/students?q=${enc(q)}`),
  addStudent: (student) => request('POST', '/students', student),
  deleteStudent: (studentId) => request('DELETE', `/students/${enc(studentId)}`),

  // Courses
  listCourses: () => request('GET', '/courses'),
  addCourse: (course) => request('POST', '/courses', course),
  deleteCourse: (courseId) => request('DELETE', `/courses/${enc(courseId)}`),
  getRoster: (courseId) => request('GET', `/courses/${enc(courseId)}/students`),

  // Enrollments
  enroll: (studentId, courseId) => request('POST', '/enrollments', { studentId, courseId }),
  unenroll: (enrollmentId) => request('DELETE', `/enrollments/${enc(enrollmentId)}`),
};
