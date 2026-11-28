<script setup>
import { reactive, ref, computed, watch } from 'vue';
import FormField from './FormField.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { validateStudent } from '@/utils/validation';

const studentStore = useStudentStore();
const notify = useNotificationStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const serverErrors = ref({});
const submitAttempted = ref(false);
const submitting = ref(false);

// only show errors after the user clicks submit
const clientErrors = computed(() => validateStudent(form));
const errors = computed(() =>
  submitAttempted.value ? { ...clientErrors.value, ...serverErrors.value } : serverErrors.value
);

// clear the server error when the user changes that field
watch(
  () => ({ ...form }),
  (now, before) => {
    for (const key of Object.keys(now)) {
      if (now[key] !== before[key] && serverErrors.value[key]) {
        const { [key]: _removed, ...rest } = serverErrors.value;
        serverErrors.value = rest;
      }
    }
  }
);

async function onSubmit() {
  submitAttempted.value = true;
  serverErrors.value = {};
  // stop if the form has errors
  if (Object.keys(clientErrors.value).length) return;

  submitting.value = true;
  try {
    const student = await studentStore.addStudent({
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
    });
    notify.success(`Added ${student.name} (ID ${student.studentId}).`);
    // reset the form
    Object.assign(form, emptyForm());
    submitAttempted.value = false;
  } catch (err) {
    // show errors from the server (like duplicate id)
    serverErrors.value = err.details || {};
    notify.error(err.message);
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <form class="card" novalidate @submit.prevent="onSubmit">
    <h2 class="card-title">Add a student</h2>
    <div class="form-grid">
      <FormField v-model="form.name" label="Name" :error="errors.name" autocomplete="name" required />
      <FormField v-model="form.studentId" label="Student ID" :error="errors.studentId" placeholder="1001" required />
      <FormField
        v-model="form.phone"
        label="Phone"
        type="tel"
        :error="errors.phone"
        placeholder="555-1234"
        autocomplete="tel"
        required
      />
      <FormField
        v-model="form.zip"
        label="ZIP code"
        :error="errors.zip"
        placeholder="77001"
        inputmode="numeric"
        autocomplete="postal-code"
        required
      />
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="submitting">
        {{ submitting ? 'Adding…' : 'Add student' }}
      </button>
    </div>
  </form>
</template>
