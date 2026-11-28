import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

// store for courses (used on the courses page and the enrollments page)
export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const loadError = ref('');

  const count = computed(() => courses.value.length);

  // get all courses from the api
  async function fetchCourses({ force = false } = {}) {
    if (loaded.value && !force) return;
    loading.value = true;
    loadError.value = '';
    try {
      courses.value = await api.listCourses();
      loaded.value = true;
    } catch (err) {
      loadError.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  // add a course
  async function addCourse(payload) {
    const { course } = await api.addCourse(payload);
    courses.value = [...courses.value, course].sort((a, b) => a.courseId.localeCompare(b.courseId));
    return course;
  }

  // delete a course
  async function deleteCourse(courseId) {
    const result = await api.deleteCourse(courseId);
    courses.value = courses.value.filter((c) => c.courseId !== courseId);
    useEnrollmentStore().handleCourseDeleted(courseId);
    return result;
  }

  return { courses, loading, loaded, loadError, count, fetchCourses, addCourse, deleteCourse };
});
