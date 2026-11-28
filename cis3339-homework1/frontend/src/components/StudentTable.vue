<script setup>
// table of students
// the actions slot lets each page put its own button (delete or remove)
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
  actionLabel: { type: String, default: 'Actions' },
});
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="$slots.actions" scope="col" class="col-actions">{{ actionLabel }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.id">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="Student ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP">{{ student.zip }}</td>
          <td v-if="$slots.actions" :data-label="actionLabel" class="col-actions">
            <slot name="actions" :student="student" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
