<script setup lang="ts">
import { computed } from 'vue'
import type { CartItem as CartItemData } from '~/types'

const props = defineProps<{ item: CartItemData; productCode?: string; note?: string }>()
const emit = defineEmits<{ 'update:quantity': [quantity: number]; remove: [] }>()

const quantity = computed({
  get: () => props.item.quantity,
  set: (q: number) => emit('update:quantity', q),
})
const lineTotal = computed(() => props.item.unitPrice * props.item.quantity)
const lineList = computed(() => props.item.listPrice * props.item.quantity)
</script>

<template>
  <article class="cart-item">
    <div class="cart-item__main">
      <NuxtLink :to="`/product/${item.productId}`" class="cart-item__media" tabindex="-1" aria-hidden="true">
        <BaseImage :src="item.image.src" :alt="item.image.alt" ratio="1 / 1" fit="contain" />
      </NuxtLink>
      <div class="cart-item__body">
        <h2 class="cart-item__title">
          <NuxtLink :to="`/product/${item.productId}`">{{ item.name }}</NuxtLink>
        </h2>
        <p v-if="productCode" class="cart-item__meta">Ürün kodu: {{ productCode }}</p>
        <p v-if="note" class="cart-item__meta">{{ note }}</p>
        <slot name="notes" />
        <div class="cart-item__footer">
          <BasePrice :amount="lineTotal" :old-amount="lineList" size="sm" tone="strong" />
          <QuantitySelector
            v-model="quantity"
            :max="item.maxQuantity"
            :product-name="item.name"
            @remove="emit('remove')"
          />
        </div>
      </div>
    </div>
    <slot name="details" />
  </article>
</template>

<style scoped>
.cart-item { border: 1px solid var(--c-border-strong); background: var(--c-white); padding: 16px 12px 0; }
.cart-item__main { display: grid; grid-template-columns: 100px 1fr; gap: 20px; padding-bottom: 16px; }
.cart-item__title { font-size: var(--fs-body); font-weight: var(--fw-medium); line-height: 1.5; }
.cart-item__title a { text-decoration: none; }
.cart-item__title a:hover { text-decoration: underline; }
.cart-item__meta { margin-top: 4px; font-size: var(--fs-small); color: var(--c-text-muted); }
.cart-item__footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 20px; }
@media (max-width: 389px) {
  .cart-item__main { grid-template-columns: 72px 1fr; gap: 12px; }
}
</style>
