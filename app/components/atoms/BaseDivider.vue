<script setup lang="ts">
withDefaults(defineProps<{ spacing?: 'none' | 'sm' | 'md' | 'lg'; tone?: 'light' | 'dark' }>(), {
  spacing: 'md',
  tone: 'light',
})
</script>

<template>
  <hr class="base-divider" :class="[`base-divider--${spacing}`, `base-divider--${tone}`]">
</template>

<style scoped>
.base-divider { border: 0; border-top: 1px solid var(--c-border); margin: 0; }
.base-divider--dark { border-top-color: rgb(255 255 255 / 0.35); }
.base-divider--sm { margin-block: 12px; }
.base-divider--md { margin-block: 24px; }
.base-divider--lg { margin-block: 40px; }
</style>
