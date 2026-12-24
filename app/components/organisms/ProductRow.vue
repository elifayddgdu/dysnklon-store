<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import type { Product } from '~/types'

defineProps<{ product: Product }>()
const { addToCart } = useCart()
</script>

<template>
  <article class="prow">
    <NuxtLink :to="`/product/${product.id}`" class="prow__img" tabindex="-1" aria-hidden="true">
      <BaseImage :src="product.images[0]?.src ?? ''" alt="" ratio="1 / 1" fit="contain" />
    </NuxtLink>
    <div class="prow__body">
      <h2 class="prow__title"><NuxtLink :to="`/product/${product.id}`">{{ product.name }}</NuxtLink></h2>
      <p v-if="product.giftNote" class="prow__gift">{{ product.giftNote }}</p>
      <p class="prow__desc">{{ product.shortDescription }}</p>
      <BaseRating :value="product.rating" :count="product.reviewCount" :size="18" />
      <BasePrice :amount="product.salePrice !== null && !product.couponCode ? product.salePrice : product.price" :old-amount="product.salePrice !== null && !product.couponCode ? product.price : null" size="sm" class="prow__price" />
      <NuxtLink :to="`/product/${product.id}`" class="prow__more"><BaseIcon name="arrow-right" :size="18" /> Daha fazlasını keşfedin</NuxtLink>
    </div>
    <BaseButton class="prow__cta" :disabled="product.stock <= 0" @click="addToCart(product)">{{ product.stock <= 0 ? 'Stokta yok' : 'Sepete Ekle' }}</BaseButton>
  </article>
</template>

<style scoped>
.prow { display: grid; grid-template-columns: 90px minmax(0, 1fr) auto; gap: 28px; padding: 36px 0; border-bottom: 1px solid var(--c-border); }
.prow__title { font-size: clamp(1.375rem, 1.1rem + 0.9vw, 1.875rem); font-weight: var(--fw-light); line-height: 1.3; }
.prow__title a { text-decoration: none; color: var(--c-text-strong); }
.prow__title a:hover { text-decoration: underline; text-underline-offset: 4px; }
.prow__gift { margin-top: 12px; font-weight: var(--fw-semibold); font-size: var(--fs-small); color: var(--c-text-strong); }
.prow__desc { margin: 4px 0 12px; font-size: var(--fs-small); color: var(--c-text); line-height: 1.6; }
.prow__price { display: flex; margin: 16px 0 12px; }
.prow__more { display: inline-flex; align-items: center; gap: 8px; font-weight: var(--fw-medium); color: var(--c-text-strong); text-decoration: none; }
.prow__more:hover { text-decoration: underline; }
.prow__cta { align-self: start; min-width: 150px; }
@media (max-width: 767px) {
  .prow { grid-template-columns: 72px minmax(0, 1fr); gap: 16px; }
  .prow__cta { grid-column: 1 / -1; width: 100%; }
}
</style>
