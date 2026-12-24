<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    src: string
    alt: string
    /** CSS aspect-ratio, örn. "1 / 1", "4 / 5"; verilmezse doğal oran */
    ratio?: string
    fit?: 'cover' | 'contain'
    background?: 'none' | 'soft' | 'dark'
    eager?: boolean
    sizes?: string
  }>(),
  { ratio: undefined, fit: 'cover', background: 'none', eager: false, sizes: undefined },
)

const failed = ref(false)
</script>

<template>
  <div class="base-image" :class="[`base-image--${background}`, `base-image--${fit}`]" :style="ratio ? { aspectRatio: ratio } : undefined">
    <img
      v-if="!failed"
      :src="src"
      :alt="alt"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      :sizes="sizes"
      decoding="async"
      class="base-image__img"
      @error="failed = true"
    >
    <div v-else class="base-image__fallback" role="img" :aria-label="alt">
      <BaseIcon name="info" :size="28" />
      <span>Görsel yüklenemedi</span>
    </div>
  </div>
</template>

<style scoped>
.base-image { position: relative; overflow: hidden; width: 100%; }
.base-image--soft { background: var(--c-bg-soft); }
.base-image--dark { background: var(--c-black); }
.base-image__img { width: 100%; height: 100%; }
.base-image--cover .base-image__img { object-fit: cover; }
.base-image--contain .base-image__img { object-fit: contain; }
.base-image__fallback {
  display: grid;
  place-items: center;
  align-content: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  min-height: 120px;
  color: var(--c-text-muted);
  font-size: var(--fs-xs);
}
</style>
