<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const is404 = computed(() => props.error.statusCode === 404)
const title = computed(() => (is404.value ? 'Sayfa bulunamadı' : 'Bir hata oluştu'))
const message = computed(() =>
  is404.value
    ? 'Aradığınız sayfa taşınmış ya da kaldırılmış olabilir.'
    : 'Beklenmeyen bir sorun oluştu. Lütfen daha sonra tekrar deneyin.',
)

useHead({ title: title.value })

function goHome(): void {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="error-page">
    <div class="container">
      <p class="error-page__code">{{ error.statusCode }}</p>
      <h1 class="error-page__title">{{ title }}</h1>
      <p class="error-page__text">{{ message }}</p>
      <button type="button" class="error-page__btn" @click="goHome">Ana sayfaya dön</button>
    </div>
  </main>
</template>

<style scoped>
.error-page {
  min-height: 70vh;
  display: grid;
  align-items: center;
  background: var(--c-black);
  color: var(--c-text-on-dark);
}
.error-page__code {
  font-size: var(--fs-small);
  color: var(--c-text-on-dark-muted);
  letter-spacing: 0.1em;
}
.error-page__title {
  margin-top: 8px;
  font-size: var(--fs-display);
  color: var(--c-text-on-dark);
}
.error-page__text {
  margin-top: 16px;
  max-width: 520px;
}
.error-page__btn {
  margin-top: 32px;
  height: var(--btn-h);
  padding-inline: var(--btn-px);
  border: 0;
  border-radius: var(--radius-0);
  background: var(--c-green);
  color: var(--c-text-strong);
  font-size: 1.0625rem;
}
.error-page__btn:hover {
  background: var(--c-green-hover);
}
</style>
