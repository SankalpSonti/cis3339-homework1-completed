<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' },
});
const emit = defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col" class="col-actions">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.id">
          <td data-label="Course ID" class="mono">{{ course.courseId }}</td>
          <td data-label="Course name">{{ course.name }}</td>
          <td data-label="Actions" class="col-actions">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === course.courseId"
              :aria-label="`Delete ${course.courseId}`"
              @click="emit('delete', course)"
            >
              {{ deletingId === course.courseId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
