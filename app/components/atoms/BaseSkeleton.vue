<script setup lang="ts">
withDefaults(defineProps<{ width?: string; height?: string; variant?: 'rect' | 'text' | 'circle' }>(), {
  width: '100%',
  height: '1em',
  variant: 'rect',
})
</script>

<template>
  <span class="base-skeleton" :class="`base-skeleton--${variant}`" :style="{ width, height }" aria-hidden="true" />
</template>

<style scoped>
.base-skeleton {
  display: block;
  background: linear-gradient(90deg, #ececec 25%, #f6f6f6 37%, #ececec 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}
.base-skeleton--text { border-radius: 2px; }
.base-skeleton--circle { border-radius: 50%; }
@keyframes shimmer {
  0% { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
@media (prefers-reduced-motion: reduce) {
  .base-skeleton { animation: none; }
}
</style>
