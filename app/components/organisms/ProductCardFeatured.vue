<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { computed } from 'vue'
import type { Product } from '~/types'

const props = defineProps<{ product: Product; moreLink?: boolean }>()
const { addToCart } = useCart()
const href = computed(() => `/product/${props.product.id}`)
const directSale = computed(() => props.product.salePrice !== null && !props.product.couponCode)
</script>

<template>
  <article class="fcard">
    <div class="fcard__badges">
      <BaseBadge v-for="b in product.badges" :key="b.label" :tone="b.tone">{{ b.label }}</BaseBadge>
    </div>
    <div class="fcard__grid">
      <div class="fcard__body">
        <h3 class="fcard__title"><NuxtLink :to="href">{{ product.name }}</NuxtLink></h3>
        <ul class="fcard__list">
          <li v-for="h in product.highlights" :key="h"><BaseRichText :text="h" /></li>
          <li v-if="product.campaignNote" class="fcard__campaign">{{ product.campaignNote }}</li>
        </ul>
        <BaseRating v-if="product.reviewCount" :value="product.rating" :count="product.reviewCount" class="fcard__rating" @count-click="navigateTo(`${href}#yorumlar`)" />
        <BasePrice
          :amount="directSale && product.salePrice !== null ? product.salePrice : product.price"
          :old-amount="directSale ? product.price : null"
          size="lg"
          tone="blue"
        />
        <CouponBox
          v-if="product.couponCode || product.giftNote"
          :basket-price="product.couponCode ? product.salePrice : null"
          :coupon-code="product.couponCode"
          :gift-note="product.giftNote"
          :gifts="product.gifts ?? []"
          class="fcard__coupon"
        >
          <NuxtLink v-if="moreLink" :to="href" class="fcard__more">Ürünü İncele</NuxtLink>
        </CouponBox>
        <div class="fcard__actions">
          <BaseButton :disabled="product.stock <= 0" @click="addToCart(product)">{{ product.stock <= 0 ? 'Stokta yok' : 'Sepete Ekle' }}</BaseButton>
          <BaseButton variant="secondary" :to="href">Ürünü İncele</BaseButton>
        </div>
      </div>
      <NuxtLink :to="href" class="fcard__media" tabindex="-1" aria-hidden="true">
        <BaseImage :src="product.images[0]?.src ?? ''" :alt="product.images[0]?.alt ?? ''" ratio="1 / 1" fit="contain" />
      </NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.fcard { position: relative; padding: 0 24px 24px; border: 1px solid var(--c-border); background: var(--c-white); height: 100%; }
.fcard__badges { display: flex; gap: 4px; min-height: 28px; margin-top: -14px; }
.fcard__grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 16px; margin-top: 20px; }
.fcard__title { font-size: var(--fs-h2-card); font-weight: var(--fw-light); line-height: 1.3; }
.fcard__title a { text-decoration: none; color: var(--c-text-strong); }
.fcard__title a:hover { text-decoration: underline; text-underline-offset: 4px; }
.fcard__list { display: grid; gap: 10px; margin: 18px 0 0; list-style: none; color: var(--c-text-muted); font-size: var(--fs-body); line-height: 1.45; }
.fcard__campaign { color: var(--c-blue); }
.fcard__rating { margin: 22px 0 18px; }
.fcard__coupon { margin-top: 18px; }
.fcard__more { justify-self: start; color: var(--c-blue); text-decoration: underline; }
.fcard__actions { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 24px; }
.fcard__media { align-self: start; }
@media (max-width: 767px) {
  .fcard__grid { grid-template-columns: 1fr; }
  .fcard__media { order: -1; width: 70%; margin: 0 auto; }
}
</style>
