<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { computed, ref } from 'vue'
import type { Product } from '~/types'

const props = defineProps<{ product: Product; visible: boolean }>()
const { addToCart } = useCart()
const dismissedCoupon = ref(false)
const price = computed(() => (props.product.salePrice !== null && !props.product.couponCode ? props.product.salePrice : props.product.price))
const savings = computed(() => (props.product.couponCode && props.product.salePrice !== null ? props.product.price - props.product.salePrice : 0))
</script>

<template>
  <Transition name="sticky">
    <aside v-if="visible" class="sticky-atc" aria-label="Hızlı sepete ekle">
      <div v-if="product.couponCode && !dismissedCoupon" class="sticky-atc__coupon">
        <BaseIcon name="clock" :size="20" />
        <span>{{ savings.toLocaleString('tr-TR') }} ₺ kupon fırsatı <strong>{{ product.couponCode }}</strong></span>
        <button type="button" aria-label="Kupon bildirimini kapat" @click="dismissedCoupon = true"><BaseIcon name="close" :size="18" /></button>
      </div>
      <div class="sticky-atc__body">
        <p class="sticky-atc__name">{{ product.name }}</p>
        <BasePrice :amount="price" tone="strong" />
        <p class="sticky-atc__inst">Vade farksız 9 taksit fırsatı. <NuxtLink to="/faq">Kampanya koşulları</NuxtLink></p>
        <BaseButton block :disabled="product.stock <= 0" @click="addToCart(product)">{{ product.stock <= 0 ? 'Stokta yok' : 'Sepete Ekle' }}</BaseButton>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.sticky-atc { position: fixed; right: 28px; bottom: 28px; z-index: var(--z-sticky); width: 440px; max-width: calc(100vw - 32px); background: var(--c-white); box-shadow: 0 6px 30px rgb(0 0 0 / 0.18); }
.sticky-atc__coupon { display: flex; align-items: center; gap: 10px; margin: -12px 12px 0 -24px; padding: 8px 12px; background: var(--c-blue); color: var(--c-white); font-size: var(--fs-small); }
.sticky-atc__coupon span { flex: 1; }
.sticky-atc__coupon button { display: grid; padding: 0; border: 0; background: none; color: var(--c-white); }
.sticky-atc__body { display: grid; gap: 6px; padding: 16px 12px 12px; }
.sticky-atc__name { font-size: var(--fs-body); color: var(--c-text-strong); }
.sticky-atc__inst { margin-bottom: 8px; color: var(--c-blue); font-size: var(--fs-small); }
.sticky-atc__inst a { color: inherit; }
.sticky-enter-active, .sticky-leave-active { transition: opacity var(--dur) var(--ease), transform var(--dur) var(--ease); }
.sticky-enter-from, .sticky-leave-to { opacity: 0; transform: translateY(20px); }
@media (max-width: 767px) {
  .sticky-atc { right: 0; bottom: 0; width: 100%; max-width: 100%; }
  .sticky-atc__coupon { margin: 0; }
  .sticky-atc__name, .sticky-atc__inst { display: none; }
  .sticky-atc__body { grid-template-columns: auto 1fr; align-items: center; gap: 12px; }
}
</style>
