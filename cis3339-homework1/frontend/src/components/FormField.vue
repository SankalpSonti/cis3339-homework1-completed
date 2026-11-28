<script setup>
import { computed, useId } from 'vue';

// reusable input with a label and error message
const model = defineModel({ type: String, default: '' });

const props = defineProps({
  label: { type: String, required: true },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  autocomplete: { type: String, default: 'off' },
  inputmode: { type: String, default: undefined },
  required: { type: Boolean, default: false },
});

// unique id so the label connects to the input
const id = useId();
const messageId = computed(() => (props.error || props.hint ? `${id}-msg` : undefined));
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label :for="id">
      {{ label }}<span v-if="required" class="required" aria-hidden="true"> *</span>
    </label>
    <input
      :id="id"
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :inputmode="inputmode"
      :required="required"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="messageId"
    />
    <p v-if="error" :id="messageId" class="field-error">{{ error }}</p>
    <p v-else-if="hint" :id="messageId" class="field-hint">{{ hint }}</p>
  </div>
</template>
