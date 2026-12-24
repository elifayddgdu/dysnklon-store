<script setup lang="ts">
import { ref, useId } from 'vue'

withDefaults(defineProps<{ text: string; placement?: 'top' | 'bottom' }>(), { placement: 'top' })
const open = ref(false)
const tipId = `tip-${useId()}`
</script>

<template>
  <span
    class="base-tooltip"
    @mouseenter="open = true"
    @mouseleave="open = false"
    @focusin="open = true"
    @focusout="open = false"
    @keydown.esc="open = false"
  >
    <span :aria-describedby="tipId"><slot /></span>
    <span :id="tipId" role="tooltip" class="base-tooltip__bubble" :class="[`is-${placement}`, { 'is-open': open }]">{{ text }}</span>
  </span>
</template>

<style scoped>
.base-tooltip { position: relative; display: inline-flex; }
.base-tooltip__bubble {
  position: absolute;
  left: 50%;
  z-index: var(--z-toast);
  width: max-content;
  max-width: 260px;
  padding: 8px 12px;
  background: var(--c-text-strong);
  color: var(--c-white);
  font-size: var(--fs-xs);
  line-height: 1.4;
  transform: translateX(-50%);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease);
}
.base-tooltip__bubble.is-top { bottom: calc(100% + 8px); }
.base-tooltip__bubble.is-bottom { top: calc(100% + 8px); }
.base-tooltip__bubble.is-open { opacity: 1; visibility: visible; }
</style>
