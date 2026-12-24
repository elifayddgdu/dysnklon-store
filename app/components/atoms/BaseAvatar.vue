<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; src?: string; size?: number }>(), { src: undefined, size: 36 })
const initials = computed(() =>
  props.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toLocaleUpperCase('tr-TR'))
    .join(''),
)
</script>

<template>
  <span class="base-avatar" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.4}px` }">
    <img v-if="src" :src="src" :alt="name" class="base-avatar__img">
    <span v-else aria-hidden="true">{{ initials }}</span>
    <span v-if="!src" class="visually-hidden">{{ name }}</span>
  </span>
</template>

<style scoped>
.base-avatar {
  display: inline-grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background: var(--c-mega);
  color: var(--c-white);
  font-weight: var(--fw-medium);
  flex-shrink: 0;
}
.base-avatar__img { width: 100%; height: 100%; object-fit: cover; }
</style>
