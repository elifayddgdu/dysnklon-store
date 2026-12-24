<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'blue' | 'green' | 'muted' | 'danger' | 'success' | 'olive' }>(), { tone: 'blue' })
</script>

<template>
  <span class="base-tag" :class="`base-tag--${tone}`"><slot /></span>
</template>

<style scoped>
.base-tag { display: inline-flex; align-items: center; gap: 6px; font-size: var(--fs-small); line-height: 1.4; }
.base-tag--blue { color: var(--c-blue); }
.base-tag--green { color: var(--c-green-hover); }
.base-tag--muted { color: var(--c-text-muted); }
.base-tag--danger { color: var(--c-danger); }
.base-tag--success { color: var(--c-success); }
.base-tag--olive { color: var(--c-olive); }
</style>
