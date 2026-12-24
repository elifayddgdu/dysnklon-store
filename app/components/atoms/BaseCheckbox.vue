<script setup lang="ts">
import { useId } from 'vue'

const model = defineModel<boolean>({ default: false })
const props = withDefaults(defineProps<{ label?: string; id?: string; disabled?: boolean; size?: 'sm' | 'md' }>(), {
  label: undefined,
  id: undefined,
  disabled: false,
  size: 'md',
})
const autoId = useId()
const inputId = props.id ?? `cb-${autoId}`
</script>

<template>
  <label class="base-checkbox" :class="[`base-checkbox--${size}`, { 'is-disabled': disabled }]" :for="inputId">
    <input :id="inputId" v-model="model" type="checkbox" class="base-checkbox__input" :disabled="disabled">
    <span class="base-checkbox__box" aria-hidden="true">
      <BaseIcon name="check" :size="16" :stroke-width="2" />
    </span>
    <span v-if="label || $slots.default" class="base-checkbox__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.base-checkbox {
  display: inline-flex;
  align-items: flex-start;
  gap: 12px;
  cursor: pointer;
  font-size: var(--fs-small);
  line-height: 1.5;
}
.base-checkbox__input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.base-checkbox__box {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  border: 1px solid var(--c-text);
  background: var(--c-white);
  color: transparent;
}
.base-checkbox--md .base-checkbox__box { width: 32px; height: 32px; }
.base-checkbox__input:checked + .base-checkbox__box {
  background: var(--c-text-strong);
  border-color: var(--c-text-strong);
  color: var(--c-white);
}
.base-checkbox__input:focus-visible + .base-checkbox__box {
  outline: 2px solid var(--c-focus);
  outline-offset: 2px;
}
.base-checkbox__label { padding-top: 1px; }
.base-checkbox--md .base-checkbox__label { padding-top: 5px; font-size: var(--fs-body); }
.is-disabled { opacity: 0.5; cursor: not-allowed; }
</style>
