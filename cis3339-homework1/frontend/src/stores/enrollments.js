import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';

// store for the list of students in the selected course
export const useEnrollmentStore = defineStore('enrollments', () => {
  const selectedCourseId = ref('');
  const roster = ref([]);
  const rosterLoading = ref(false);
  const rosterError = ref('');

  // get the students in a course
  async function fetchRoster(courseId) {
    selectedCourseId.value = courseId;
    roster.value = [];
    rosterError.value = '';
    if (!courseId) {
      rosterLoading.value = false;
      return;
    }

    rosterLoading.value = true;
    try {
      const data = await api.getRoster(courseId);
      // only use it if the user didn't switch courses
      if (selectedCourseId.value === courseId) roster.value = data.students;
    } catch (err) {
      if (selectedCourseId.value === courseId) rosterError.value = err.message;
    } finally {
      if (selectedCourseId.value === courseId) rosterLoading.value = false;
    }
  }

  // enroll a student, then reload the list if it's the same course
  async function enroll(studentId, courseId) {
    const result = await api.enroll(studentId, courseId);
    if (selectedCourseId.value === courseId) await fetchRoster(courseId);
    return result;
  }

  // remove a student from the course
  async function unenroll(enrollmentId) {
    const result = await api.unenroll(enrollmentId);
    roster.value = roster.value.filter((s) => s.enrollmentId !== enrollmentId);
    return result;
  }

  // called when a student gets deleted
  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((s) => s.studentId !== studentId);
  }

  // called when a course gets deleted
  function handleCourseDeleted(courseId) {
    if (selectedCourseId.value === courseId) {
      selectedCourseId.value = '';
      roster.value = [];
    }
  }

  return {
    selectedCourseId, roster, rosterLoading, rosterError,
    fetchRoster, enroll, unenroll, removeStudentFromRoster, handleCourseDeleted,
  };
});
