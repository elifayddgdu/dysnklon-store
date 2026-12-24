<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useCart } from '~/composables/useCart'
import { computed } from 'vue'
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()
const { addToCart } = useCart()
const toast = useToast()
const href = computed(() => `/product/${props.product.id}`)
const devices = computed(() => props.product.specs.find((s) => s.label === 'Uyumlu cihazlar')?.value.split(', ') ?? [])
const outOfStock = computed(() => props.product.stock <= 0)

function notify(): void {
  toast.info('Bu ürün şu an stokta yok. Stok bildirimi demo sürümünde gönderilmez.')
}
</script>

<template>
  <article class="acard" :aria-labelledby="`ac-${product.id}`">
    <div class="acard__top">
      <div class="acard__badges">
        <BaseBadge v-for="b in product.badges.slice(0, 1)" :key="b.label" :tone="b.tone">{{ b.label }}</BaseBadge>
      </div>
      <NuxtLink :to="href" class="acard__media" tabindex="-1" aria-hidden="true">
        <BaseImage :src="product.images[0]?.src ?? ''" :alt="product.images[0]?.alt ?? product.name" ratio="1 / 1" fit="contain" />
      </NuxtLink>
      <h3 :id="`ac-${product.id}`" class="acard__title"><NuxtLink :to="href">{{ product.name }}</NuxtLink></h3>
      <p class="acard__label">Uyumlu olduğu cihazlar:</p>
      <ul class="acard__devices">
        <li v-for="d in devices" :key="d">{{ d }}</li>
      </ul>
      <p class="acard__color">{{ product.colorCount }} renk seçeneği</p>
    </div>
    <div class="acard__bottom">
      <p class="acard__stock">{{ outOfStock ? 'Stokta yok' : '' }}</p>
      <BasePrice :amount="product.salePrice ?? product.price" :old-amount="product.salePrice !== null ? product.price : null" />
      <BaseButton v-if="outOfStock" class="acard__cta acard__cta--notify" @click="notify">Haber Ver</BaseButton>
      <BaseButton v-else class="acard__cta" @click="addToCart(product)">Sepete Ekle</BaseButton>
    </div>
  </article>
</template>

<style scoped>
.acard { display: grid; grid-row: span 2; grid-template-rows: subgrid; row-gap: 0; border: 1px solid var(--c-border); background: var(--c-white); }
.acard__top { display: flex; flex-direction: column; padding: 0 11px 14px; }
.acard__badges { min-height: 28px; margin-top: -14px; }
.acard__media { display: block; width: 70%; margin: 0 auto 10px; }
.acard__title { font-size: 1rem; font-weight: var(--fw-regular); line-height: 1.65; }
.acard__title a { color: var(--c-text-strong); text-decoration: none; }
.acard__title a:hover { text-decoration: underline; text-underline-offset: 3px; }
.acard__label { margin-top: 14px; font-size: 0.9375rem; color: var(--c-text); }
.acard__devices { display: grid; gap: 3px; margin: 10px 0 14px 18px; list-style: disc; font-size: 0.875rem; line-height: 1.35; color: var(--c-text); }
.acard__color { margin-top: auto; font-size: 0.875rem; color: var(--c-text); }
.acard__bottom { display: grid; align-content: start; gap: 10px; padding: 8px 11px 17px; border-top: 1px solid var(--c-border); }
.acard__stock { min-height: 20px; font-size: var(--fs-small); color: var(--c-text); }
.acard__cta { width: 100%; min-height: 48px; }
.acard__cta--notify { background: var(--c-dark-btn); border-color: var(--c-dark-btn); color: var(--c-white); }
.acard__cta--notify:hover { background: var(--c-black); }
</style>
