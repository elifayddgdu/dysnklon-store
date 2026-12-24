<script setup lang="ts">
import type { BreadcrumbItem } from '~/types/ui'

defineProps<{ items: BreadcrumbItem[] }>()
</script>

<template>
  <nav class="breadcrumb" aria-label="Buradasınız">
    <div class="container">
      <ol class="breadcrumb__list">
        <li v-for="(item, i) in items" :key="`${item.label}-${i}`" class="breadcrumb__item">
          <NuxtLink v-if="item.to && i < items.length - 1" :to="item.to" class="breadcrumb__link">{{ item.label }}</NuxtLink>
          <span v-else aria-current="page" class="breadcrumb__current">{{ item.label }}</span>
          <BaseIcon v-if="i < items.length - 1" name="chevron-right" :size="18" class="breadcrumb__sep" />
        </li>
      </ol>
    </div>
  </nav>
</template>

<style scoped>
.breadcrumb { border-bottom: 1px solid var(--c-border); background: var(--c-white); }
.breadcrumb__list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  min-height: 60px;
  padding-block: 12px;
  list-style: none;
  font-size: var(--fs-body);
}
.breadcrumb__item { display: inline-flex; align-items: center; gap: 12px; }
.breadcrumb__link { color: var(--c-text-muted); text-underline-offset: 3px; }
.breadcrumb__current { color: var(--c-text-strong); font-weight: var(--fw-medium); }
.breadcrumb__sep { color: var(--c-text); }
@media (max-width: 767px) {
  .breadcrumb__list { font-size: var(--fs-small); min-height: 48px; }
}
</style>
