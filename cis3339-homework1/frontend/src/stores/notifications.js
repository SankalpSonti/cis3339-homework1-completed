import { ref } from 'vue';
import { defineStore } from 'pinia';

// store for the popup messages (toasts)
export const useNotificationStore = defineStore('notifications', () => {
  const toasts = ref([]);
  let nextId = 1;

  function dismiss(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  // add a message and remove it after a few seconds
  function push(type, message, timeout = 4500) {
    const id = nextId++;
    // only keep the last 3
    toasts.value = [...toasts.value, { id, type, message }].slice(-3);
    if (timeout) setTimeout(() => dismiss(id), timeout);
  }

  const success = (message) => push('success', message);
  const error = (message) => push('error', message, 7000);

  return { toasts, push, success, error, dismiss };
});
