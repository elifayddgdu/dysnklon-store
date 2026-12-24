<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { computed } from 'vue'
import type { Bundle, Product } from '~/types'
import { formatPrice } from '~/utils/format'

const props = defineProps<{ bundle: Bundle; products: Product[] }>()
const { addBundleToCart } = useCart()
const listTotal = computed(() => props.products.reduce((s, p) => s + p.price, 0))
const savings = computed(() => listTotal.value - props.bundle.bundlePrice)
</script>

<template>
  <section class="bundle" :aria-labelledby="`bundle-${bundle.id}`">
    <h2 :id="`bundle-${bundle.id}`" class="bundle__title">{{ bundle.title }}</h2>
    <p class="bundle__note">{{ bundle.note }}</p>
    <div class="bundle__grid">
      <ul class="bundle__items">
        <li v-for="p in products" :key="p.id">
          <NuxtLink :to="`/product/${p.id}`" class="bundle__item">
            <BaseImage :src="p.images[0]?.src ?? ''" :alt="p.images[0]?.alt ?? ''" ratio="1 / 1" fit="contain" />
            <h3 class="bundle__name">{{ p.name }}</h3>
            <BasePrice :amount="p.price" size="sm" tone="strong" />
          </NuxtLink>
        </li>
      </ul>
      <div class="bundle__summary">
        <dl>
          <div class="bundle__row bundle__row--total">
            <dt>Toplam</dt>
            <dd><del>{{ formatPrice(listTotal) }}</del> <strong>{{ formatPrice(bundle.bundlePrice) }}</strong></dd>
          </div>
          <div class="bundle__row"><dt>Kazancınız</dt><dd>{{ formatPrice(savings) }}</dd></div>
        </dl>
        <BaseButton block :disabled="products.some((p) => p.stock <= 0)" @click="addBundleToCart(bundle, products)">Birlikte al</BaseButton>
        <p class="bundle__fine">*Ürünlerden birini sepetinizden kaldırdığınızda kampanyaya özel indirim de sepetinizden silinir.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bundle { padding-block: 40px; }
.bundle__title { font-size: var(--fs-h2); }
.bundle__note { margin-top: 12px; color: var(--c-text); line-height: 1.6; }
.bundle__grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 28px; margin-top: 28px; }
.bundle__items { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; list-style: none; }
.bundle__item { display: grid; gap: 12px; padding: 16px; border: 1px solid var(--c-border-strong); background: var(--c-white); text-decoration: none; color: var(--c-text-strong); height: 100%; }
.bundle__name { font-size: var(--fs-body); font-weight: var(--fw-regular); line-height: 1.5; }
.bundle__summary { display: grid; gap: 16px; align-content: start; }
.bundle__row { display: flex; justify-content: space-between; gap: 12px; padding-block: 6px; }
.bundle__row dt, .bundle__row dd { margin: 0; }
.bundle__row--total { font-size: 1.25rem; }
.bundle__row--total del { color: var(--c-text-muted); font-size: 0.8em; }
.bundle__row--total strong { color: var(--c-blue); font-weight: var(--fw-medium); }
.bundle__row:not(.bundle__row--total) { color: var(--c-blue); font-size: var(--fs-small); }
.bundle__fine { font-size: var(--fs-xs); color: var(--c-text-muted); }
@media (max-width: 1023px) {
  .bundle__grid { grid-template-columns: 1fr; }
}
@media (max-width: 479px) {
  .bundle__items { grid-template-columns: 1fr; }
}
</style>
