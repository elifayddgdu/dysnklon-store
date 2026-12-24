<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** Yükleniyor / hata / boş durumları için ortak görünüm */
withDefaults(
  defineProps<{ state: 'loading' | 'error' | 'empty'; title?: string; message?: string; icon?: IconName; tone?: 'light' | 'dark' }>(),
  { title: undefined, message: undefined, icon: undefined, tone: 'light' },
)
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="state" :class="[`state--${state}`, `state--${tone}`]" :role="state === 'error' ? 'alert' : 'status'">
    <BaseSpinner v-if="state === 'loading'" size="lg" />
    <BaseIcon v-else :name="icon ?? (state === 'error' ? 'info' : 'search')" :size="44" :stroke-width="1.1" />
    <h2 class="state__title">
      {{ title ?? (state === 'loading' ? 'Yükleniyor…' : state === 'error' ? 'Bir sorun oluştu' : 'Sonuç bulunamadı') }}
    </h2>
    <p v-if="message" class="state__msg">{{ message }}</p>
    <BaseButton v-if="state === 'error'" variant="outline" size="sm" icon-left="return" @click="emit('retry')">Tekrar dene</BaseButton>
    <slot />
  </div>
</template>

<style scoped>
.state { display: grid; justify-items: center; gap: 14px; padding: 64px 24px; text-align: center; color: var(--c-text-muted); }
.state--dark { color: var(--c-text-on-dark-muted); }
.state__title { font-size: 1.375rem; color: var(--c-text-strong); }
.state--dark .state__title { color: var(--c-white); }
.state__msg { max-width: 480px; line-height: 1.6; }
</style>
