<script setup lang="ts">
import { useScrollLock } from '~/composables/useScrollLock'
import { useFocusTrap } from '~/composables/useFocusTrap'
import { ref, toRef, useId } from 'vue'

const props = withDefaults(defineProps<{ open: boolean; title: string; side?: 'right' | 'left' | 'bottom'; width?: string }>(), {
  side: 'right',
  width: '440px',
})
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
const titleId = `drawer-title-${useId()}`
const open = toRef(props, 'open')

useScrollLock(open)
useFocusTrap(panel, open, { onEscape: () => emit('close') })
</script>

<template>
  <Teleport to="body">
    <Transition :name="`drawer-${side}`">
      <div v-if="open" class="drawer" @mousedown.self="emit('close')">
        <aside
          ref="panel"
          class="drawer__panel"
          :class="`drawer__panel--${side}`"
          :style="side !== 'bottom' ? { width } : undefined"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
        >
          <header class="drawer__head">
            <h2 :id="titleId" class="drawer__title">{{ title }}</h2>
            <button type="button" class="drawer__close" aria-label="Kapat" @click="emit('close')">
              <BaseIcon name="close" :size="26" />
            </button>
          </header>
          <div class="drawer__body"><slot /></div>
          <footer v-if="$slots.footer" class="drawer__foot"><slot name="footer" /></footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer { position: fixed; inset: 0; z-index: var(--z-drawer); background: var(--c-overlay); }
.drawer__panel {
  position: absolute;
  display: flex;
  flex-direction: column;
  max-width: 100%;
  background: var(--c-white);
  outline: none;
  box-shadow: 0 0 40px rgb(0 0 0 / 0.2);
}
.drawer__panel--right { top: 0; right: 0; bottom: 0; }
.drawer__panel--left { top: 0; left: 0; bottom: 0; }
.drawer__panel--bottom { left: 0; right: 0; bottom: 0; max-height: 88vh; }
.drawer__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 20px 24px; border-bottom: 1px solid var(--c-border); }
.drawer__title { font-size: 1.5rem; font-weight: var(--fw-light); }
.drawer__close { display: grid; place-items: center; width: 44px; height: 44px; margin-right: -10px; padding: 0; border: 0; background: none; }
.drawer__body { flex: 1; overflow-y: auto; padding: 20px 24px; }
.drawer__foot { padding: 20px 24px; border-top: 1px solid var(--c-border); background: var(--c-white); }
.drawer-right-enter-active, .drawer-right-leave-active,
.drawer-left-enter-active, .drawer-left-leave-active,
.drawer-bottom-enter-active, .drawer-bottom-leave-active { transition: opacity var(--dur) var(--ease); }
.drawer-right-enter-active .drawer__panel, .drawer-right-leave-active .drawer__panel,
.drawer-left-enter-active .drawer__panel, .drawer-left-leave-active .drawer__panel,
.drawer-bottom-enter-active .drawer__panel, .drawer-bottom-leave-active .drawer__panel { transition: transform var(--dur) var(--ease); }
.drawer-right-enter-from, .drawer-right-leave-to, .drawer-left-enter-from, .drawer-left-leave-to, .drawer-bottom-enter-from, .drawer-bottom-leave-to { opacity: 0; }
.drawer-right-enter-from .drawer__panel, .drawer-right-leave-to .drawer__panel { transform: translateX(100%); }
.drawer-left-enter-from .drawer__panel, .drawer-left-leave-to .drawer__panel { transform: translateX(-100%); }
.drawer-bottom-enter-from .drawer__panel, .drawer-bottom-leave-to .drawer__panel { transform: translateY(100%); }
</style>
