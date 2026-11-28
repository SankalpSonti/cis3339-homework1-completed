import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

// store for students (used on the students page and the enrollments page)
export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const loadError = ref('');

  const searchResults = ref([]);
  const lastQuery = ref('');
  const searching = ref(false);

  const count = computed(() => students.value.length);

  const byName = (a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId);

  // get all students from the api
  async function fetchStudents({ force = false } = {}) {
    if (loaded.value && !force) return;
    loading.value = true;
    loadError.value = '';
    try {
      students.value = await api.listStudents();
      loaded.value = true;
    } catch (err) {
      loadError.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  // search by name or id
  async function searchStudents(q) {
    searching.value = true;
    try {
      searchResults.value = await api.searchStudents(q);
      lastQuery.value = q;
    } finally {
      searching.value = false;
    }
  }

  function clearSearch() {
    searchResults.value = [];
    lastQuery.value = '';
  }

  // add a student (errors go back to the form)
  async function addStudent(payload) {
    const { student } = await api.addStudent(payload);
    students.value = [...students.value, student].sort(byName);
    return student;
  }

  // delete a student
  async function deleteStudent(studentId) {
    const result = await api.deleteStudent(studentId);
    const keep = (s) => s.studentId !== studentId;
    students.value = students.value.filter(keep);
    searchResults.value = searchResults.value.filter(keep);
    // also take them out of the course list on the enrollments page
    useEnrollmentStore().removeStudentFromRoster(studentId);
    return result;
  }

  return {
    students, loading, loaded, loadError, count,
    searchResults, lastQuery, searching,
    fetchStudents, searchStudents, clearSearch, addStudent, deleteStudent,
  };
});
