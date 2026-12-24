<script setup lang="ts">
defineOptions({ inheritAttrs: false })

const model = defineModel<string>({ default: '' })

withDefaults(
  defineProps<{
    id?: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'search' | 'number'
    prefix?: string
    invalid?: boolean
    tone?: 'light' | 'dark'
  }>(),
  { id: undefined, type: 'text', prefix: undefined, invalid: false, tone: 'light' },
)
</script>

<template>
  <div class="base-input" :class="[`base-input--${tone}`, { 'is-invalid': invalid, 'has-prefix': prefix }]">
    <span v-if="prefix" class="base-input__prefix" aria-hidden="true">{{ prefix }}</span>
    <input
      :id="id"
      v-bind="$attrs"
      v-model="model"
      :type="type"
      class="base-input__field"
      :aria-invalid="invalid || undefined"
    >
    <slot name="suffix" />
  </div>
</template>

<style scoped>
.base-input {
  display: flex;
  align-items: center;
  min-height: var(--input-h);
  border: 1px solid var(--c-border-strong);
  background: var(--c-white);
  transition: border-color var(--dur-fast) var(--ease);
}
.base-input:focus-within {
  border-color: var(--c-text-strong);
}
.base-input.is-invalid {
  border-color: var(--c-danger);
}
.base-input__prefix {
  padding-left: 14px;
  color: var(--c-text);
  white-space: nowrap;
}
.base-input__field {
  flex: 1;
  min-width: 0;
  height: 100%;
  min-height: calc(var(--input-h) - 2px);
  padding: 0 14px;
  border: 0;
  background: transparent;
  outline: none;
}
.has-prefix .base-input__field {
  padding-left: 4px;
}
.base-input--dark {
  border-color: transparent;
  border-bottom-color: var(--c-white);
  background: transparent;
  color: var(--c-white);
}
</style>
