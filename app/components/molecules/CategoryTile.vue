<script setup lang="ts">
import type { ImageAsset } from '~/types'

withDefaults(defineProps<{ label: string; to: string; image: ImageAsset; variant?: 'square' | 'portrait'; tone?: 'soft' | 'dark' }>(), {
  variant: 'square',
  tone: 'soft',
})
</script>

<template>
  <NuxtLink :to="to" class="category-tile" :class="`category-tile--${variant}`">
    <BaseImage
      :src="image.src"
      :alt="image.alt"
      :ratio="variant === 'square' ? '1 / 1' : '3 / 4'"
      :background="tone"
      class="category-tile__media"
    />
    <span class="category-tile__label">{{ label }}</span>
  </NuxtLink>
</template>

<style scoped>
.category-tile { display: grid; gap: 18px; text-decoration: none; color: var(--c-text-strong); }
.category-tile--square .category-tile__media { border-radius: 6px; }
.category-tile__media :deep(img) { transition: transform var(--dur-slow) var(--ease); }
.category-tile:hover .category-tile__media :deep(img) { transform: scale(1.04); }
.category-tile__label { font-size: 1.125rem; line-height: 1.45; }
.category-tile:hover .category-tile__label { text-decoration: underline; text-underline-offset: 4px; }
.category-tile--portrait .category-tile__label { font-size: 1.25rem; }
</style>
