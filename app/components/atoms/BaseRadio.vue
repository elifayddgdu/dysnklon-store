<script setup lang="ts">
import { useId } from 'vue'

const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{ value: string; name: string; label?: string; disabled?: boolean }>(), {
  label: undefined,
  disabled: false,
})
const inputId = `rd-${useId()}-${props.value}`
</script>

<template>
  <label class="base-radio" :class="{ 'is-disabled': disabled }" :for="inputId">
    <input :id="inputId" v-model="model" type="radio" class="base-radio__input" :name="name" :value="value" :disabled="disabled">
    <span class="base-radio__dot" aria-hidden="true" />
    <span class="base-radio__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.base-radio {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}
.base-radio__input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.base-radio__dot {
  width: 22px;
  height: 22px;
  border: 1px solid var(--c-text);
  border-radius: 50%;
  flex-shrink: 0;
  display: grid;
  place-items: center;
}
.base-radio__dot::after {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: transparent;
}
.base-radio__input:checked + .base-radio__dot::after { background: var(--c-text-strong); }
.base-radio__input:focus-visible + .base-radio__dot { outline: 2px solid var(--c-focus); outline-offset: 2px; }
.is-disabled { opacity: 0.5; cursor: not-allowed; }
</style>
