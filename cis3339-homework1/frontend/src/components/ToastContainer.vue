<script setup>
import { storeToRefs } from 'pinia';
import { useNotificationStore } from '@/stores/notifications';

const notifications = useNotificationStore();
// storeToRefs keeps it reactive
const { toasts } = storeToRefs(notifications);
</script>

<template>
  <!-- aria-live so screen readers read the messages -->
  <div class="toast-region" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast"
        :class="`toast-${toast.type}`"
        :role="toast.type === 'error' ? 'alert' : 'status'"
      >
        <span>{{ toast.message }}</span>
        <button type="button" class="toast-close" aria-label="Dismiss message" @click="notifications.dismiss(toast.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
