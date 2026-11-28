<script setup>
// shows loading, empty, or error messages
defineProps({
  variant: {
    type: String,
    default: 'empty',
    validator: (v) => ['loading', 'empty', 'error'].includes(v),
  },
});
defineEmits(['retry']);
</script>

<template>
  <div class="status" :class="`status-${variant}`" :role="variant === 'error' ? 'alert' : 'status'">
    <span v-if="variant === 'loading'" class="spinner" aria-hidden="true"></span>
    <p><slot /></p>
    <button v-if="variant === 'error'" type="button" class="btn btn-ghost btn-sm" @click="$emit('retry')">
      Try again
    </button>
  </div>
</template>
