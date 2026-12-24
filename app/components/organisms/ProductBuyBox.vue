<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { computed, ref } from 'vue'
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()
const emit = defineEmits<{ added: [] }>()
const { addToCart } = useCart()
const quantity = ref(1)
const directSale = computed(() => props.product.salePrice !== null && !props.product.couponCode)
const inStock = computed(() => props.product.stock > 0)
const lowStock = computed(() => props.product.stock > 0 && props.product.stock <= 10)

function add(): void {
  if (addToCart(props.product, quantity.value, { giftFlow: true })) emit('added')
}
</script>

<template>
  <div class="buybox">
    <div class="buybox__badges">
      <BaseBadge v-if="product.isNew" tone="new" variant="outline">Yeni</BaseBadge>
      <BaseBadge v-for="b in product.badges" :key="b.label" :tone="b.tone">{{ b.label }}</BaseBadge>
    </div>
    <p class="buybox__model">{{ product.model }}</p>
    <BaseRating :value="product.rating" :count="product.reviewCount" @count-click="navigateTo('#yorumlar')" />
    <p class="buybox__short">{{ product.shortDescription }}</p>
    <h1 class="buybox__name">{{ product.name }}</h1>

    <ul class="buybox__hl">
      <li v-for="h in product.highlights" :key="h"><BaseRichText :text="h" /></li>
    </ul>

    <div class="buybox__purchase">
      <BaseTag :tone="inStock ? (lowStock ? 'olive' : 'success') : 'danger'">
        {{ inStock ? (lowStock ? `Son ${product.stock} ürün` : 'Stokta mevcut') : 'Stokta yok' }}
      </BaseTag>
      <ProductPrice
        :price="directSale && product.salePrice !== null ? product.salePrice : product.price"
        size="lg"
        show-installment
      >
        <template #installment-link><NuxtLink to="/faq">Kampanya koşulları</NuxtLink></template>
      </ProductPrice>
      <p v-if="directSale" class="buybox__old">Liste fiyatı: <del>{{ product.price.toLocaleString('tr-TR') }},00 ₺</del></p>

      <div v-if="product.variants?.length" class="buybox__variants" role="group" aria-label="Renk seçin">
        <p class="buybox__label">Renk seçin: <strong>{{ product.color }}</strong></p>
        <div class="buybox__variant-list">
          <span class="buybox__variant is-current" aria-current="true">{{ product.color }}</span>
          <NuxtLink v-for="v in product.variants" :key="v.productId" :to="`/product/${v.productId}`" class="buybox__variant">{{ v.label }}</NuxtLink>
        </div>
      </div>

      <CouponBox
        v-if="product.couponCode || product.giftNote"
        :basket-price="product.couponCode ? product.salePrice : null"
        :coupon-code="product.couponCode"
        :gift-note="product.giftNote"
        :gifts="product.gifts ?? []"
      />
      <p v-if="product.campaignNote" class="buybox__campaign"><BaseIcon name="clock" :size="20" /> {{ product.campaignNote }}</p>

      <div class="buybox__actions">
        <QuantitySelector v-if="inStock" v-model="quantity" :max="Math.min(5, product.stock)" :product-name="product.name" @remove="quantity = 1" />
        <BaseButton class="buybox__cta" :disabled="!inStock" @click="add">{{ inStock ? 'Sepete Ekle' : 'Stokta yok' }}</BaseButton>
      </div>
      <FavoriteButton :product-id="product.id" :product-name="product.name" variant="text" />
    </div>
  </div>
</template>

<style scoped>
.buybox { display: grid; gap: 16px; align-content: start; }
.buybox__badges { display: flex; flex-wrap: wrap; gap: 6px; }
.buybox__model { font-size: 2rem; font-weight: var(--fw-semibold); line-height: 1.1; color: var(--c-text-strong); letter-spacing: -0.01em; text-transform: lowercase; }
.buybox__short { font-size: 1.125rem; line-height: 1.6; }
.buybox__name { font-size: clamp(1.5rem, 1.3rem + 0.5vw, 1.75rem); font-weight: var(--fw-light); line-height: 1.15; }
.buybox__hl { display: grid; gap: 8px; margin-left: 18px; }
.buybox__hl :deep(strong) { font-weight: var(--fw-semibold); }
.buybox__purchase { display: grid; gap: 16px; margin-top: 12px; padding-top: 20px; border-top: 1px solid var(--c-border); }
.buybox__old { font-size: var(--fs-small); color: var(--c-text-muted); }
.buybox__label { font-size: var(--fs-small); margin-bottom: 8px; }
.buybox__variant-list { display: flex; flex-wrap: wrap; gap: 8px; }
.buybox__variant { padding: 10px 14px; border: 1px solid var(--c-border-strong); font-size: var(--fs-small); text-decoration: none; color: var(--c-text-strong); }
.buybox__variant:hover { border-color: var(--c-text-strong); }
.buybox__variant.is-current { border: 2px solid var(--c-text-strong); font-weight: var(--fw-medium); }
.buybox__campaign { display: flex; gap: 8px; color: var(--c-text); font-size: var(--fs-small); line-height: 1.5; }
.buybox__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.buybox__cta { flex: 1; min-width: 200px; }
</style>
