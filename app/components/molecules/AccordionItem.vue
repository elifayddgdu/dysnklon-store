<script setup lang="ts">
import { ref, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    title: string
    defaultOpen?: boolean
    headingLevel?: 2 | 3 | 4
    tone?: 'light' | 'dark'
    size?: 'sm' | 'md' | 'lg'
    bordered?: boolean
  }>(),
  { defaultOpen: false, headingLevel: 3, tone: 'light', size: 'md', bordered: true },
)

const open = ref(props.defaultOpen)
const uid = useId()
const panelId = `acc-panel-${uid}`
const btnId = `acc-btn-${uid}`
</script>

<template>
  <div class="accordion" :class="[`accordion--${tone}`, `accordion--${size}`, { 'accordion--bordered': bordered, 'is-open': open }]">
    <component :is="`h${headingLevel}`" class="accordion__heading">
      <button
        :id="btnId"
        type="button"
        class="accordion__trigger"
        :aria-expanded="open"
        :aria-controls="panelId"
        @click="open = !open"
      >
        <slot name="title">{{ title }}</slot>
        <BaseIcon name="chevron-down" :size="24" class="accordion__chevron" />
      </button>
    </component>
    <div v-show="open" :id="panelId" role="region" :aria-labelledby="btnId" class="accordion__panel">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.accordion--bordered { border-bottom: 1px solid var(--c-border); }
.accordion--dark.accordion--bordered { border-bottom-color: rgb(255 255 255 / 0.35); }
.accordion__heading { font-size: inherit; font-weight: inherit; color: inherit; }
.accordion__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 20px 0;
  border: 0;
  background: none;
  text-align: left;
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
  color: var(--c-text-strong);
}
.accordion--sm .accordion__trigger { padding: 14px 0; font-size: var(--fs-small); }
.accordion--lg .accordion__trigger { padding: 26px 0; font-size: 1.125rem; }
.accordion--dark .accordion__trigger { color: var(--c-white); }
.accordion__chevron { transition: transform var(--dur) var(--ease); }
.is-open .accordion__chevron { transform: rotate(180deg); }
.accordion__panel { padding-bottom: 20px; }
</style>
