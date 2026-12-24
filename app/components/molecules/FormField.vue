<script setup lang="ts">
import { computed, useId } from 'vue'

const props = withDefaults(
  defineProps<{ label: string; id?: string; error?: string | null; hint?: string; required?: boolean }>(),
  { id: undefined, error: null, hint: undefined, required: false },
)
const autoId = useId()
const fieldId = computed(() => props.id ?? `field-${autoId}`)
const errorId = computed(() => `${fieldId.value}-error`)
const hintId = computed(() => `${fieldId.value}-hint`)
const describedBy = computed(
  () => [props.error ? errorId.value : null, props.hint ? hintId.value : null].filter(Boolean).join(' ') || undefined,
)
</script>

<template>
  <div class="form-field" :class="{ 'is-invalid': !!error }">
    <BaseLabel :for="fieldId" :required="required">{{ label }}</BaseLabel>
    <slot :id="fieldId" :described-by="describedBy" :invalid="!!error" />
    <p v-if="hint && !error" :id="hintId" class="form-field__hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="form-field__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.form-field { display: grid; gap: 10px; }
.form-field__hint { font-size: var(--fs-xs); color: var(--c-text-muted); }
.form-field__error { font-size: var(--fs-xs); color: var(--c-danger); }
</style>
