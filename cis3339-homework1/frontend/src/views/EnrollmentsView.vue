<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();
const { loading: studentsLoading, loadError: studentsError } = storeToRefs(studentStore);
const { loading: coursesLoading, loadError: coursesError } = storeToRefs(courseStore);

const loading = computed(() => studentsLoading.value || coursesLoading.value);
const loadError = computed(() => studentsError.value || coursesError.value);

const route = useRoute();
const router = useRouter();

// load students and courses for the dropdowns
async function loadAll() {
  await Promise.all([studentStore.fetchStudents({ force: true }), courseStore.fetchCourses({ force: true })]);

  // if a course was already picked (or is in the url), load its students again
  const course = typeof route.query.course === 'string' ? route.query.course : enrollmentStore.selectedCourseId;
  if (course) {
    if (route.query.course !== course) router.replace({ query: { course } });
    enrollmentStore.fetchRoster(course);
  }
}

onMounted(loadAll);
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Enrollments</h1>
      <p class="page-subtitle">Enroll students in courses and view course rosters.</p>
    </header>

    <StatusMessage v-if="loading" variant="loading">Loading students and courses…</StatusMessage>
    <StatusMessage v-else-if="loadError" variant="error" @retry="loadAll">{{ loadError }}</StatusMessage>
    <div v-else class="two-col">
      <EnrollmentForm />
      <CourseRoster />
    </div>
  </div>
</template>
