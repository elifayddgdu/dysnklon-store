<script setup lang="ts">
import { useToast } from '~/composables/useToast'
const { toasts, dismiss } = useToast()
</script>

<template>
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast" :class="`toast--${t.tone}`" :role="t.tone === 'error' ? 'alert' : 'status'">
        <BaseIcon :name="t.tone === 'success' ? 'check' : 'info'" :size="22" class="toast__icon" />
        <p class="toast__msg">{{ t.message }}</p>
        <NuxtLink v-if="t.action" :to="t.action.to" class="toast__action" @click="dismiss(t.id)">{{ t.action.label }}</NuxtLink>
        <button type="button" class="toast__close" aria-label="Bildirimi kapat" @click="dismiss(t.id)">
          <BaseIcon name="close" :size="18" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: var(--z-toast);
  display: grid;
  gap: 10px;
  width: min(420px, calc(100vw - 40px));
  pointer-events: none;
}
.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 12px 14px 16px;
  background: var(--c-text-strong);
  color: var(--c-white);
  box-shadow: 0 8px 24px rgb(0 0 0 / 0.2);
  pointer-events: auto;
  font-size: var(--fs-small);
  border-left: 4px solid var(--c-blue);
}
.toast--success { border-left-color: var(--c-green); }
.toast--error { border-left-color: #ff5a4e; }
.toast__msg { flex: 1; line-height: 1.4; }
.toast__action { color: var(--c-white); font-weight: var(--fw-medium); white-space: nowrap; }
.toast__close { display: grid; place-items: center; width: 32px; height: 32px; padding: 0; border: 0; background: none; color: var(--c-white); }
.toast-enter-active, .toast-leave-active { transition: opacity var(--dur) var(--ease), transform var(--dur) var(--ease); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(24px); }
@media (max-width: 767px) {
  .toasts { top: auto; bottom: 16px; right: 16px; left: 16px; width: auto; }
}
</style>
