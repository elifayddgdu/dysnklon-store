<script setup lang="ts">
import { useScrollLock } from '~/composables/useScrollLock'
import { useFocusTrap } from '~/composables/useFocusTrap'
import { ref, toRef, useId } from 'vue'

const props = withDefaults(
  defineProps<{ open: boolean; title: string; size?: 'sm' | 'md' | 'lg' | 'full'; hideTitle?: boolean; tone?: 'light' | 'dark' }>(),
  { size: 'md', hideTitle: false, tone: 'light' },
)
const emit = defineEmits<{ close: [] }>()

const panel = ref<HTMLElement | null>(null)
const titleId = `modal-title-${useId()}`
const open = toRef(props, 'open')

useScrollLock(open)
useFocusTrap(panel, open, { onEscape: () => emit('close') })
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal" :class="`modal--${tone}`" @mousedown.self="emit('close')">
        <div ref="panel" class="modal__panel" :class="`modal__panel--${size}`" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1">
          <header class="modal__head" :class="{ 'visually-hidden': hideTitle }">
            <h2 :id="titleId" class="modal__title">{{ title }}</h2>
          </header>
          <button type="button" class="modal__close" aria-label="Kapat" @click="emit('close')">
            <BaseIcon name="close" :size="26" />
          </button>
          <div class="modal__body"><slot /></div>
          <footer v-if="$slots.footer" class="modal__foot"><slot name="footer" /></footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--c-overlay);
  overflow-y: auto;
}
.modal__panel {
  position: relative;
  width: 100%;
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  background: var(--c-white);
  color: var(--c-text);
  outline: none;
}
.modal--dark .modal__panel { background: var(--c-black); color: var(--c-white); }
.modal--dark .modal__title { color: var(--c-white); }
.modal__panel--sm { max-width: 460px; }
.modal__panel--md { max-width: 640px; }
.modal__panel--lg { max-width: 1040px; }
.modal__panel--full { max-width: none; height: calc(100vh - 48px); }
.modal__head { padding: 32px 64px 0 32px; }
.modal__title { font-size: 1.75rem; font-weight: var(--fw-light); }
.modal__close {
  position: absolute;
  top: 16px;
  right: 16px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
}
.modal__body { padding: 24px 32px 32px; }
.modal__foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; padding: 0 32px 32px; }
.modal-enter-active,
.modal-leave-active { transition: opacity var(--dur) var(--ease); }
.modal-enter-active .modal__panel,
.modal-leave-active .modal__panel { transition: transform var(--dur) var(--ease); }
.modal-enter-from,
.modal-leave-to { opacity: 0; }
.modal-enter-from .modal__panel,
.modal-leave-to .modal__panel { transform: translateY(16px); }
@media (max-width: 767px) {
  .modal { padding: 0; align-items: end; }
  .modal__panel { max-height: 92vh; }
  .modal__panel--full { height: 100vh; max-height: 100vh; }
  .modal__head { padding: 24px 56px 0 20px; }
  .modal__body { padding: 20px; }
  .modal__foot { padding: 0 20px 20px; }
  .modal__title { font-size: 1.375rem; }
}
</style>
