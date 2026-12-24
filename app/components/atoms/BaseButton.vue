<script setup lang="ts">
import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '~/utils/icons'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'dark' | 'outline' | 'outline-dark' | 'link'
    size?: 'md' | 'sm'
    block?: boolean
    loading?: boolean
    disabled?: boolean
    to?: RouteLocationRaw
    href?: string
    type?: 'button' | 'submit' | 'reset'
    iconLeft?: IconName
    iconRight?: IconName
  }>(),
  {
    variant: 'primary',
    size: 'md',
    block: false,
    loading: false,
    disabled: false,
    to: undefined,
    href: undefined,
    type: 'button',
    iconLeft: undefined,
    iconRight: undefined,
  },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const isInactive = computed(() => props.disabled || props.loading)
const classes = computed(() => [
  'base-button',
  `base-button--${props.variant}`,
  `base-button--${props.size}`,
  { 'base-button--block': props.block, 'is-loading': props.loading, 'is-disabled': isInactive.value },
])

function onClick(event: MouseEvent): void {
  if (isInactive.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}
</script>

<template>
  <NuxtLink
    v-if="to && !isInactive"
    :to="to"
    :class="classes"
    @click="onClick"
  >
    <BaseIcon v-if="iconLeft" :name="iconLeft" :size="20" />
    <span class="base-button__label"><slot /></span>
    <BaseIcon v-if="iconRight" :name="iconRight" :size="20" />
  </NuxtLink>
  <a
    v-else-if="href && !isInactive"
    :href="href"
    :class="classes"
    @click="onClick"
  >
    <BaseIcon v-if="iconLeft" :name="iconLeft" :size="20" />
    <span class="base-button__label"><slot /></span>
    <BaseIcon v-if="iconRight" :name="iconRight" :size="20" />
  </a>
  <button
    v-else
    :type="type"
    :class="classes"
    :disabled="isInactive"
    :aria-busy="loading || undefined"
    @click="onClick"
  >
    <BaseSpinner v-if="loading" size="sm" class="base-button__spinner" />
    <BaseIcon v-else-if="iconLeft" :name="iconLeft" :size="20" />
    <span class="base-button__label"><slot /></span>
    <BaseIcon v-if="iconRight && !loading" :name="iconRight" :size="20" />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: var(--btn-h);
  padding: 0 var(--btn-px);
  border: 1px solid transparent;
  border-radius: var(--radius-0);
  font-size: 1.0625rem;
  font-weight: var(--fw-regular);
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background-color var(--dur-fast) var(--ease),
    border-color var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease);
}
.base-button--sm {
  min-height: var(--btn-h-sm);
  padding: 0 16px;
  font-size: var(--fs-body);
}
.base-button--block {
  display: flex;
  width: 100%;
}
.base-button--primary {
  background: var(--c-green);
  color: var(--c-text-strong);
}
.base-button--primary:hover {
  background: var(--c-green-hover);
}
.base-button--secondary {
  background: var(--c-grey-btn);
  color: var(--c-text-strong);
}
.base-button--secondary:hover {
  background: var(--c-grey-btn-hover);
}
.base-button--dark {
  background: var(--c-dark-btn);
  color: var(--c-white);
}
.base-button--dark:hover {
  background: var(--c-black);
}
.base-button--outline {
  background: transparent;
  border-color: var(--c-text-strong);
  color: var(--c-text-strong);
}
.base-button--outline:hover {
  background: var(--c-text-strong);
  color: var(--c-white);
}
.base-button--outline-dark {
  background: transparent;
  border-color: var(--c-white);
  color: var(--c-white);
}
.base-button--outline-dark:hover {
  background: var(--c-white);
  color: var(--c-black);
}
.base-button--link {
  min-height: auto;
  padding: 0;
  background: none;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-size: inherit;
}
.base-button--link:hover {
  text-decoration-thickness: 2px;
}
.is-disabled {
  cursor: not-allowed;
  opacity: 0.55;
}
.is-loading {
  opacity: 0.85;
}
</style>
