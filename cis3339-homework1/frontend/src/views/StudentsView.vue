<script setup>
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import StudentForm from '@/components/StudentForm.vue';
import StudentSearch from '@/components/StudentSearch.vue';
import StudentTable from '@/components/StudentTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notify = useNotificationStore();
const { students, loading, loadError, count } = storeToRefs(studentStore);

const deletingId = ref('');

// load students when the page opens
onMounted(() => studentStore.fetchStudents());

// delete a student after asking to confirm
async function deleteStudent(student) {
  const ok = window.confirm(
    `Delete ${student.name} (ID ${student.studentId})?\nThis also removes all of their course enrollments.`
  );
  if (!ok) return;

  deletingId.value = student.studentId;
  try {
    const { removedEnrollments } = await studentStore.deleteStudent(student.studentId);
    const extra = removedEnrollments ? ` and ${removedEnrollments} enrollment${removedEnrollments === 1 ? '' : 's'}` : '';
    notify.success(`Deleted ${student.name}${extra}.`);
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
      <h1>Students</h1>
      <p class="page-subtitle">Add, find, and remove students.</p>
    </header>

    <div class="two-col">
      <StudentForm />
      <StudentSearch :deleting-id="deletingId" @delete="deleteStudent" />
    </div>

    <section class="card" aria-labelledby="all-students-heading">
      <div class="card-header">
        <h2 id="all-students-heading" class="card-title">All students</h2>
        <span v-if="!loading && !loadError" class="badge">{{ count }}</span>
      </div>

      <StatusMessage v-if="loading" variant="loading">Loading students…</StatusMessage>
      <StatusMessage v-else-if="loadError" variant="error" @retry="studentStore.fetchStudents({ force: true })">
        {{ loadError }}
      </StatusMessage>
      <StatusMessage v-else-if="!students.length">No students yet. Add one above.</StatusMessage>
      <StudentTable v-else :students="students" caption="All students">
        <template #actions="{ student }">
          <button
            type="button"
            class="btn btn-danger btn-sm"
            :disabled="deletingId === student.studentId"
            :aria-label="`Delete ${student.name}`"
            @click="deleteStudent(student)"
          >
            {{ deletingId === student.studentId ? 'Deleting…' : 'Delete' }}
          </button>
        </template>
      </StudentTable>
    </section>
  </div>
</template>
