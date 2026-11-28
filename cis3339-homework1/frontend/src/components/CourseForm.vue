<script setup>
import { reactive, ref, computed } from 'vue';
import FormField from './FormField.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { validateCourse, normalizeCourseId } from '@/utils/validation';

const courseStore = useCourseStore();
const notify = useNotificationStore();

const form = reactive({ courseId: '', name: '' });
const serverErrors = ref({});
const submitAttempted = ref(false);
const submitting = ref(false);

// only show errors after the user clicks submit
const clientErrors = computed(() => validateCourse(form));
const errors = computed(() =>
  submitAttempted.value ? { ...clientErrors.value, ...serverErrors.value } : serverErrors.value
);

async function onSubmit() {
  submitAttempted.value = true;
  serverErrors.value = {};
  // stop if the form has errors
  if (Object.keys(clientErrors.value).length) return;

  submitting.value = true;
  try {
    const course = await courseStore.addCourse({
      courseId: normalizeCourseId(form.courseId),
      name: form.name.trim(),
    });
    notify.success(`Added ${course.courseId}: ${course.name}.`);
    form.courseId = '';
    form.name = '';
    submitAttempted.value = false;
  } catch (err) {
    serverErrors.value = err.details || {};
    notify.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="card" novalidate @submit.prevent="onSubmit">
    <h2 class="card-title">Add a course</h2>
    <div class="form-grid">
      <FormField
        v-model="form.courseId"
        label="Course ID"
        :error="errors.courseId"
        placeholder="CIS 3339"
        hint="Saved in uppercase, e.g. CIS 3339"
        required
      />
      <FormField
        v-model="form.name"
        label="Course name"
        :error="errors.name"
        placeholder="Enterprise Applications Development"
        required
      />
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add course' }}
      </button>
    </div>
  </form>
</template>
