<script setup lang="ts">
import type { Product } from '~/types'

withDefaults(defineProps<{ products: Product[]; loading?: boolean; columns?: 2 | 3 | 4; skeletonCount?: number; card?: 'product' | 'accessory' }>(), {
  loading: false,
  columns: 3,
  skeletonCount: 6,
  card: 'product',
})
</script>

<template>
  <ul class="pgrid" :class="`pgrid--${columns}`" :aria-busy="loading">
    <template v-if="loading">
      <li v-for="n in skeletonCount" :key="`sk-${n}`" class="pgrid__sk" aria-hidden="true">
        <BaseSkeleton height="220px" />
        <BaseSkeleton height="20px" width="80%" variant="text" />
        <BaseSkeleton height="16px" width="60%" variant="text" />
        <BaseSkeleton height="16px" width="50%" variant="text" />
        <BaseSkeleton height="54px" width="140px" />
      </li>
    </template>
    <li v-for="(p, i) in products" v-else :key="p.id" class="pgrid__item">
      <AccessoryCard v-if="card === 'accessory'" :product="p" />
      <ProductCard v-else :product="p" :eager="i < 3" />
    </li>
  </ul>
</template>

<style scoped>
.pgrid { display: grid; gap: 40px 28px; list-style: none; }
.pgrid--2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.pgrid--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.pgrid--4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
/* Referanstaki gibi: aynı satırdaki kartlarda fiyat bölümü aynı hizada başlar (subgrid). */
.pgrid__item { display: grid; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; padding-top: 14px; }
.pgrid__sk { display: grid; gap: 14px; padding: 20px 16px; border: 1px solid var(--c-border); }
@media (max-width: 1279px) {
  .pgrid--4 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 1023px) {
  .pgrid--3, .pgrid--4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 16px; }
}
@media (max-width: 599px) {
  .pgrid--2, .pgrid--3, .pgrid--4 { grid-template-columns: 1fr; }
}
</style>
