<script setup lang="ts">
import { computed } from 'vue'
import { formatPrice } from '~/utils/format'

const props = withDefaults(
  defineProps<{
    price: number
    /** Kupon/sepet fiyatı; referanstaki "Sepette: 49.999 ₺" satırı */
    salePrice?: number | null
    couponCode?: string
    size?: 'sm' | 'md' | 'lg'
    tone?: 'default' | 'blue'
    showInstallment?: boolean
  }>(),
  { salePrice: null, couponCode: undefined, size: 'md', tone: 'default', showInstallment: false },
)

const hasSale = computed(() => props.salePrice !== null && props.salePrice < props.price)
</script>

<template>
  <div class="product-price">
    <BasePrice :amount="price" :size="size" :tone="tone" />
    <p v-if="hasSale && salePrice !== null" class="product-price__sale">
      Sepette: <strong>{{ formatPrice(salePrice) }}</strong>
    </p>
    <p v-if="couponCode" class="product-price__coupon">
      Kupon kodu: <strong>{{ couponCode }}</strong>
    </p>
    <p v-if="showInstallment" class="product-price__installment">
      Vade farksız 9 taksit fırsatı.
      <slot name="installment-link" />
    </p>
  </div>
</template>

<style scoped>
.product-price { display: grid; gap: 2px; }
.product-price__sale,
.product-price__coupon { color: var(--c-blue); font-size: var(--fs-body); }
.product-price__sale strong,
.product-price__coupon strong { font-weight: var(--fw-semibold); }
.product-price__installment { margin-top: 6px; color: var(--c-blue); font-size: var(--fs-small); }
</style>
