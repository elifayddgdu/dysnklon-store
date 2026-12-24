<script setup lang="ts">
withDefaults(defineProps<{ for?: string; required?: boolean }>(), { for: undefined, required: false })
</script>

<template>
  <label class="base-label" :for="$props.for">
    <slot /><span v-if="required" class="base-label__req" aria-hidden="true">*</span>
  </label>
</template>

<style scoped>
.base-label {
  display: inline-block;
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  color: var(--c-text-strong);
}
</style>
