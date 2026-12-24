<script setup lang="ts">
import type { UspDef } from '~/types/ui'

defineProps<{ usp: UspDef }>()
const emit = defineEmits<{ open: [id: UspDef['id']] }>()
</script>

<template>
  <button type="button" class="usp-item" aria-haspopup="dialog" @click="emit('open', usp.id)">
    <BaseIcon :name="usp.icon" :size="28" :stroke-width="1.4" class="usp-item__icon" />
    <span class="usp-item__text">
      <span class="usp-item__title">{{ usp.title }}</span>
      <span class="usp-item__link">{{ usp.linkLabel }}</span>
    </span>
  </button>
</template>

<style scoped>
.usp-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  min-height: 169px;
  padding: 16px 16px 24px;
  border: 1px solid var(--c-text);
  background: var(--c-white);
  text-align: left;
}
.usp-item__icon { color: var(--c-text-muted); }
.usp-item__text { display: grid; gap: 18px; }
.usp-item__title { font-size: 1.0625rem; color: var(--c-text-strong); text-decoration: underline; text-underline-offset: 4px; }
.usp-item__link { font-size: 0.9375rem; text-decoration: underline; text-underline-offset: 3px; color: var(--c-text-muted); }
.usp-item:hover .usp-item__title, .usp-item:hover .usp-item__link { text-decoration-thickness: 2px; }
</style>
