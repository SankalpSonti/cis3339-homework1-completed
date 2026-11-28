<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import SelectField from './SelectField.vue';
import StudentTable from './StudentTable.vue';
import StatusMessage from './StatusMessage.vue';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const { courses } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const { selectedCourseId, roster, rosterLoading, rosterError } = storeToRefs(enrollmentStore);
const notify = useNotificationStore();

const removingId = ref('');

const courseOptions = computed(() =>
  courses.value.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` }))
);
const selectedCourse = computed(() => courses.value.find((c) => c.courseId === selectedCourseId.value));

const router = useRouter();

// when a course is picked, load its students
// also save it in the url so refreshing keeps it
const courseChoice = computed({
  get: () => selectedCourseId.value,
  set: (value) => {
    router.replace({ query: value ? { course: value } : {} });
    enrollmentStore.fetchRoster(value);
  },
});

// remove a student from this course
async function unenroll(student) {
  const label = selectedCourse.value?.courseId ?? 'this course';
  if (!window.confirm(`Remove ${student.name} from ${label}?`)) return;
  removingId.value = student.enrollmentId;
  try {
    await enrollmentStore.unenroll(student.enrollmentId);
    notify.success(`Removed ${student.name} from ${label}.`);
  } catch (err) {
    notify.error(err.message);
  } finally {
    removingId.value = '';
  }
}
</script>

<template>
  <section class="card" aria-labelledby="roster-heading">
    <div class="card-header">
      <h2 id="roster-heading" class="card-title">Students in a course</h2>
      <span v-if="selectedCourseId && !rosterLoading && !rosterError" class="badge">{{ roster.length }}</span>
    </div>

    <SelectField
      v-model="courseChoice"
      label="Course"
      placeholder="-- Select course --"
      :options="courseOptions"
      :disabled="!courses.length"
    />

    <StatusMessage v-if="!selectedCourseId">Pick a course to see who is enrolled.</StatusMessage>
    <StatusMessage v-else-if="rosterLoading" variant="loading">Loading roster…</StatusMessage>
    <StatusMessage v-else-if="rosterError" variant="error" @retry="enrollmentStore.fetchRoster(selectedCourseId)">
      {{ rosterError }}
    </StatusMessage>
    <StatusMessage v-else-if="!roster.length">No students are enrolled in {{ selectedCourseId }} yet.</StatusMessage>
    <StudentTable
      v-else
      :students="roster"
      :caption="`Students enrolled in ${selectedCourseId}`"
      action-label="Enrollment"
    >
      <template #actions="{ student }">
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          :disabled="removingId === student.enrollmentId"
          :aria-label="`Remove ${student.name} from ${selectedCourseId}`"
          @click="unenroll(student)"
        >
          {{ removingId === student.enrollmentId ? 'Removing…' : 'Remove' }}
        </button>
      </template>
    </StudentTable>
  </section>
</template>
