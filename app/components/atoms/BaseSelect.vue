<script setup lang="ts">
import type { SelectOption } from '~/types/ui'

defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })
withDefaults(
  defineProps<{
    options: SelectOption[]
    id?: string
    placeholder?: string
    disabled?: boolean
    invalid?: boolean
    variant?: 'box' | 'bare'
  }>(),
  { id: undefined, placeholder: 'Lütfen bir seçenek seçin.', disabled: false, invalid: false, variant: 'box' },
)
</script>

<template>
  <div class="base-select" :class="[`base-select--${variant}`, { 'is-invalid': invalid, 'is-disabled': disabled }]">
    <select :id="id" v-bind="$attrs" v-model="model" class="base-select__field" :disabled="disabled" :aria-invalid="invalid || undefined">
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="opt in options" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
    </select>
    <BaseIcon name="chevron-down" :size="20" class="base-select__chevron" />
  </div>
</template>

<style scoped>
.base-select { position: relative; display: flex; align-items: center; }
.base-select__field {
  width: 100%;
  min-height: var(--input-h);
  padding: 0 44px 0 14px;
  border: 1px solid var(--c-border-strong);
  border-radius: var(--radius-0);
  background: var(--c-white);
  appearance: none;
  cursor: pointer;
}
.base-select--bare .base-select__field {
  min-height: 40px;
  padding: 0 32px 0 0;
  border: 0;
  background: transparent;
}
.base-select__field:focus { outline: none; border-color: var(--c-text-strong); }
.base-select__field:focus-visible { outline: 2px solid var(--c-focus); outline-offset: 2px; }
.is-invalid .base-select__field { border-color: var(--c-danger); }
.is-disabled .base-select__field { background: var(--c-bg-soft); cursor: not-allowed; color: var(--c-text-muted); }
.base-select__chevron { position: absolute; right: 12px; pointer-events: none; }
.base-select--bare .base-select__chevron { right: 0; }
</style>
