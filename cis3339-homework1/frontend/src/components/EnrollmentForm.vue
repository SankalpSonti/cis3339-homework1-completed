<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import SelectField from './SelectField.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const { students } = storeToRefs(useStudentStore());
const { courses } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const notify = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const errors = ref({});
const submitting = ref(false);

// dropdown options from the students and courses in the database
const studentOptions = computed(() =>
  students.value.map((s) => ({ value: s.studentId, label: `${s.name} (${s.studentId})` }))
);
const courseOptions = computed(() =>
  courses.value.map((c) => ({ value: c.courseId, label: `${c.name} (${c.courseId})` }))
);

async function onSubmit() {
  // make sure both are picked
  errors.value = {};
  if (!studentId.value) errors.value.studentId = 'Select a student';
  if (!courseId.value) errors.value.courseId = 'Select a course';
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const { message } = await enrollmentStore.enroll(studentId.value, courseId.value);
    notify.success(message);
    studentId.value = '';
  } catch (err) {
    errors.value = err.details || {};
    notify.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="card" novalidate @submit.prevent="onSubmit">
    <h2 class="card-title">Enroll a student in a course</h2>
    <p v-if="!students.length || !courses.length" class="notice">
      You need at least one student and one course before you can enroll anyone.
      <RouterLink v-if="!students.length" to="/students">Add a student</RouterLink>
      <template v-if="!students.length && !courses.length"> · </template>
      <RouterLink v-if="!courses.length" to="/courses">Add a course</RouterLink>
    </p>
    <div class="form-grid">
      <SelectField
        v-model="studentId"
        label="Student"
        placeholder="-- Select student --"
        :options="studentOptions"
        :error="errors.studentId"
        :disabled="!students.length"
        required
      />
      <SelectField
        v-model="courseId"
        label="Course"
        placeholder="-- Select course --"
        :options="courseOptions"
        :error="errors.courseId"
        :disabled="!courses.length"
        required
      />
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="submitting || !students.length || !courses.length">
        {{ submitting ? 'Enrolling…' : 'Enroll student' }}
      </button>
    </div>
  </form>
</template>
