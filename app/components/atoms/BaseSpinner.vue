<script setup lang="ts">
withDefaults(defineProps<{ size?: 'sm' | 'md' | 'lg'; label?: string }>(), { size: 'md', label: 'Yükleniyor...' })
</script>

<template>
  <span class="base-spinner" :class="`base-spinner--${size}`" role="status">
    <span class="visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped>
.base-spinner {
  display: inline-block;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
.base-spinner--sm { width: 16px; height: 16px; }
.base-spinner--md { width: 28px; height: 28px; }
.base-spinner--lg { width: 44px; height: 44px; border-width: 3px; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .base-spinner { animation-duration: 2.4s; }
}
</style>
