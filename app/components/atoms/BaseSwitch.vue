<script setup lang="ts">
const model = defineModel<boolean>({ default: false })
defineProps<{ label: string }>()

function toggle(): void {
  model.value = !model.value
}
</script>

<template>
  <button type="button" role="switch" class="base-switch" :aria-checked="model" @click="toggle">
    <span class="base-switch__track" aria-hidden="true"><span class="base-switch__thumb" /></span>
    <span class="base-switch__label">{{ label }}</span>
  </button>
</template>

<style scoped>
.base-switch {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 0;
  border: 0;
  background: none;
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  color: var(--c-text-strong);
  text-align: left;
}
.base-switch__track {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: var(--radius-pill);
  background: var(--c-border);
  transition: background var(--dur) var(--ease);
}
.base-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--c-white);
  box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
  transition: transform var(--dur) var(--ease);
}
.base-switch[aria-checked='true'] .base-switch__track { background: var(--c-text-strong); }
.base-switch[aria-checked='true'] .base-switch__thumb { transform: translateX(20px); }
</style>
