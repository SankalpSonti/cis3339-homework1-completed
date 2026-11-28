<script setup>
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notify = useNotificationStore();
const { courses, loading, loadError, count } = storeToRefs(courseStore);

const deletingId = ref('');

// load courses when the page opens
onMounted(() => courseStore.fetchCourses());

// delete a course after asking to confirm
async function deleteCourse(course) {
  const ok = window.confirm(
    `Delete ${course.courseId} (${course.name})?\nAll enrollments in this course will also be removed.`
  );
  if (!ok) return;

  deletingId.value = course.courseId;
  try {
    const { removedEnrollments } = await courseStore.deleteCourse(course.courseId);
    const extra = removedEnrollments ? ` and ${removedEnrollments} enrollment${removedEnrollments === 1 ? '' : 's'}` : '';
    notify.success(`Deleted ${course.courseId}${extra}.`);
  } catch (err) {
    notify.error(err.message);
  } finally {
    deletingId.value = '';
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <h1>Courses</h1>
      <p class="page-subtitle">Create and manage the course catalog.</p>
    </header>

    <div class="two-col two-col-narrow">
      <CourseForm />

      <section class="card" aria-labelledby="all-courses-heading">
        <div class="card-header">
          <h2 id="all-courses-heading" class="card-title">All courses</h2>
          <span v-if="!loading && !loadError" class="badge">{{ count }}</span>
        </div>
        <StatusMessage v-if="loading" variant="loading">Loading courses…</StatusMessage>
        <StatusMessage v-else-if="loadError" variant="error" @retry="courseStore.fetchCourses({ force: true })">
          {{ loadError }}
        </StatusMessage>
        <StatusMessage v-else-if="!courses.length">No courses yet. Add one to get started.</StatusMessage>
        <CourseTable v-else :courses="courses" :deleting-id="deletingId" @delete="deleteCourse" />
      </section>
    </div>
  </div>
</template>
