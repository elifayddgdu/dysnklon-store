<script setup lang="ts">
import type { ImageAsset, Product } from '~/types'

/** image verilirse ürünün ilk görseli yerine kullanılır (vitrin kartları) */
defineProps<{ product: Product; image?: ImageAsset }>()
</script>

<template>
  <NuxtLink :to="`/product/${product.id}`" class="ccard">
    <div class="ccard__badges">
      <BaseBadge v-for="b in product.badges.slice(0, 1)" :key="b.label" :tone="b.tone">{{ b.label }}</BaseBadge>
    </div>
    <BaseImage :src="image?.src ?? product.images[0]?.src ?? ''" :alt="image?.alt ?? product.images[0]?.alt ?? ''" ratio="400 / 503" fit="cover" background="soft" class="ccard__img" />
    <h3 class="ccard__title">{{ product.name }}</h3>
    <BasePrice :amount="product.salePrice !== null && !product.couponCode ? product.salePrice : product.price" size="sm" class="ccard__price" />
  </NuxtLink>
</template>

<style scoped>
.ccard { position: relative; display: grid; gap: 0; align-content: start; text-decoration: none; color: var(--c-text-strong); }
.ccard__badges { position: absolute; top: -11px; left: 9px; z-index: 1; }
/* Fırsat vitrininde tüm etiketler siyah */
.ccard__badges :deep(.base-badge) { background: var(--c-black); color: var(--c-white); }
.ccard__img { border-radius: 6px; }
.ccard__img :deep(img) { transition: transform var(--dur-slow) var(--ease); }
.ccard:hover .ccard__img :deep(img) { transform: scale(1.04); }
.ccard__title {
  display: -webkit-box;
  overflow: hidden;
  margin-top: 22px;
  font-size: 1rem;
  font-weight: var(--fw-regular);
  line-height: 1.4;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.ccard:hover .ccard__title { text-decoration: underline; text-underline-offset: 3px; }
.ccard__price { margin-top: 10px; font-size: 1rem; }
</style>
