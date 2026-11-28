<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import FormField from './FormField.vue';
import StudentTable from './StudentTable.vue';
import StatusMessage from './StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const emit = defineEmits(['delete']);
defineProps({ deletingId: { type: String, default: '' } });

const studentStore = useStudentStore();
const notify = useNotificationStore();
const { searchResults, lastQuery, searching } = storeToRefs(studentStore);

const query = ref('');
const error = ref('');

// search when the form is submitted
async function onSearch() {
  error.value = '';
  const q = query.value.trim();
  if (!q) {
    error.value = 'Enter a name or student ID';
    return;
  }
  try {
    await studentStore.searchStudents(q);
  } catch (err) {
    notify.error(err.message);
  }
}

// clear the search box and results
function onClear() {
  query.value = '';
  error.value = '';
  studentStore.clearSearch();
}
</script>

<template>
  <section class="card" aria-labelledby="search-heading">
    <h2 id="search-heading" class="card-title">Search for a student</h2>
    <form class="search-row" role="search" novalidate @submit.prevent="onSearch">
      <FormField v-model="query" label="Name or student ID" :error="error" placeholder="e.g. John or 1001" />
      <div class="search-buttons">
        <button type="submit" class="btn btn-primary" :disabled="searching">
          {{ searching ? 'Searching…' : 'Search' }}
        </button>
        <button v-if="lastQuery" type="button" class="btn btn-ghost" @click="onClear">Clear</button>
      </div>
    </form>

    <template v-if="lastQuery">
      <StatusMessage v-if="searching" variant="loading">Searching…</StatusMessage>
      <StatusMessage v-else-if="!searchResults.length">No students match "{{ lastQuery }}".</StatusMessage>
      <template v-else>
        <p class="result-count" role="status">
          {{ searchResults.length }} result{{ searchResults.length === 1 ? '' : 's' }} for "{{ lastQuery }}"
        </p>
        <StudentTable :students="searchResults" caption="Search results">
          <template #actions="{ student }">
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === student.studentId"
              :aria-label="`Delete ${student.name}`"
              @click="emit('delete', student)"
            >
              {{ deletingId === student.studentId ? 'Deleting…' : 'Delete' }}
            </button>
          </template>
        </StudentTable>
      </template>
    </template>
  </section>
</template>
