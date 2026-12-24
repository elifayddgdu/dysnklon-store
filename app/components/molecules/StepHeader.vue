<script setup lang="ts">
withDefaults(defineProps<{ step: number; title: string; state?: 'active' | 'done' | 'upcoming' }>(), { state: 'upcoming' })
const emit = defineEmits<{ edit: [] }>()
</script>

<template>
  <div class="step-header" :class="`is-${state}`">
    <span class="step-header__num" aria-hidden="true">
      <BaseIcon v-if="state === 'done'" name="check" :size="20" />
      <template v-else>{{ step }}</template>
    </span>
    <h2 class="step-header__title">
      <span class="visually-hidden">Adım {{ step }}: </span>{{ title }}
      <span v-if="state === 'done'" class="visually-hidden">(tamamlandı)</span>
    </h2>
    <BaseButton v-if="state === 'done'" variant="link" class="step-header__edit" @click="emit('edit')">Düzenle</BaseButton>
  </div>
</template>

<style scoped>
.step-header { display: flex; align-items: center; gap: 14px; padding: 32px 32px; }
.step-header__num {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 1.375rem;
  font-weight: var(--fw-light);
  flex-shrink: 0;
}
.step-header__title { font-size: 1.75rem; font-weight: var(--fw-light); }
.step-header.is-upcoming { color: var(--c-text-muted); }
.step-header.is-upcoming .step-header__title { color: var(--c-text-muted); }
.step-header.is-done .step-header__num { background: var(--c-text-strong); color: var(--c-white); border-color: var(--c-text-strong); }
.step-header__edit { margin-left: auto; font-size: var(--fs-small); }
@media (max-width: 767px) {
  .step-header { padding: 20px 16px; }
  .step-header__title { font-size: 1.375rem; }
}
</style>
