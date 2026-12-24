<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'
import { useCompare, COMPARE_LIMIT } from '~/composables/useCompare'
import { useCart } from '~/composables/useCart'
import { computed } from 'vue'
import type { Product } from '~/types'
import { formatPrice } from '~/utils/format'

const props = withDefaults(defineProps<{ product: Product; eager?: boolean }>(), { eager: false })
const { addToCart } = useCart()
const ui = useUiStore()
const href = computed(() => `/product/${props.product.id}`)
const directSale = computed(() => props.product.salePrice !== null && !props.product.couponCode)
const shownPrice = computed(() => (directSale.value && props.product.salePrice !== null ? props.product.salePrice : props.product.price))
const outOfStock = computed(() => props.product.stock <= 0)

const toast = useToast()
function notify(): void {
  toast.info('Bu ürün şu an stokta yok. Stok bildirimi demo sürümünde gönderilmez.')
}

const compare = useCompare()
const compared = computed({
  get: () => compare.has(props.product.id),
  set: (on: boolean) => compare.set(props.product, on),
})
const compareFull = computed(() => !compared.value && compare.items.value.length >= COMPARE_LIMIT)
</script>

<template>
  <article class="pcard" :aria-labelledby="`pc-${product.id}`">
    <div class="pcard__top">
      <div class="pcard__badges">
        <BaseBadge v-for="b in product.badges" :key="b.label" :tone="b.tone">{{ b.label }}</BaseBadge>
      </div>
      <FavoriteButton :product-id="product.id" :product-name="product.name" class="pcard__fav" />
      <NuxtLink :to="href" class="pcard__media" tabindex="-1" aria-hidden="true">
        <BaseImage :src="product.images[0]?.src ?? ''" :alt="product.images[0]?.alt ?? product.name" ratio="1 / 1" fit="contain" :eager="eager" />
      </NuxtLink>
      <button type="button" class="pcard__quick" @click="ui.openQuickView(product.id)">Hızlı bak<span class="visually-hidden">: {{ product.name }}</span></button>
      <p v-if="product.isNew" class="pcard__new">Yeni</p>
      <h3 :id="`pc-${product.id}`" class="pcard__title"><NuxtLink :to="href">{{ product.name }}</NuxtLink></h3>
      <ul class="pcard__hl">
        <li v-for="h in product.highlights" :key="h"><BaseRichText :text="h" /></li>
      </ul>
      <div class="pcard__meta">
        <BaseRating v-if="product.reviewCount" :value="product.rating" :count="product.reviewCount" :size="20" @count-click="navigateTo(`${href}#yorumlar`)" />
        <p v-if="product.colorCount > 0 && !product.tags.includes('tip:el')">{{ product.colorCount }} renk seçeneği</p>
        <p v-if="product.contentsNote">{{ product.contentsNote }}</p>
      </div>
    </div>
    <div class="pcard__bottom">
      <BasePrice :amount="shownPrice" :old-amount="directSale ? product.price : null" />
      <div v-if="product.couponCode || product.giftNote" class="pcard__offer">
        <p v-if="product.couponCode && product.salePrice !== null">Sepette: <strong>{{ formatPrice(product.salePrice) }}</strong></p>
        <p v-if="product.couponCode">Kupon kodu: <strong>{{ product.couponCode }}</strong></p>
        <p v-if="product.giftNote">{{ product.giftNote }}</p>
      </div>
      <p v-if="outOfStock" class="pcard__oos">Stokta yok</p>
      <BaseButton v-if="outOfStock" class="pcard__cta pcard__cta--notify" @click="notify">Haber Ver</BaseButton>
      <BaseButton v-else class="pcard__cta" @click="addToCart(product)">Sepete Ekle</BaseButton>
    </div>
    <BaseCheckbox v-model="compared" size="sm" :disabled="compareFull" class="pcard__compare">
      Karşılaştır<span class="visually-hidden">: {{ product.name }}</span>
    </BaseCheckbox>
  </article>
</template>

<style scoped>
.pcard {
  position: relative;
  display: grid;
  grid-row: span 2;
  grid-template-rows: subgrid;
  row-gap: 0;
  border: 1px solid var(--c-border);
  background: var(--c-white);
}
.pcard__top { position: relative; flex: 1; padding: 0 16px 16px; }
.pcard__badges { display: flex; flex-wrap: wrap; gap: 4px; min-height: 28px; margin-top: -14px; }
.pcard__fav { position: absolute; top: 18px; right: 12px; z-index: 1; }
.pcard__media { display: block; width: 56%; margin: 8px auto 24px; }
.pcard__quick {
  position: absolute;
  top: 170px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  border: 0;
  background: var(--c-text-strong);
  color: var(--c-white);
  font-size: var(--fs-xs);
  opacity: 0;
  transition: opacity var(--dur-fast) var(--ease);
}
.pcard:hover .pcard__quick,
.pcard__quick:focus-visible { opacity: 1; }
.pcard__new { color: var(--c-orange); margin-bottom: 4px; }
.pcard__title { font-size: 1.0625rem; font-weight: var(--fw-regular); line-height: 1.75; }
.pcard__title a { text-decoration: none; color: var(--c-text-strong); }
.pcard__title a:hover { text-decoration: underline; text-underline-offset: 3px; }
.pcard__hl { display: grid; gap: 6px; margin: 24px 0 0 22px; list-style: disc; font-size: 0.9375rem; line-height: 1.5; color: var(--c-text); }
.pcard__hl :deep(strong) { font-weight: var(--fw-semibold); color: var(--c-text-strong); }
.pcard__meta { display: grid; gap: 4px; margin-top: 20px; font-size: 0.9375rem; color: var(--c-text); }
.pcard__bottom { display: grid; align-content: start; gap: 12px; padding: 18px 16px 20px; border-top: 1px solid var(--c-border); }
.pcard__offer { display: grid; gap: 2px; color: var(--c-blue); font-size: 0.9375rem; line-height: 1.55; }
.pcard__offer strong { font-weight: var(--fw-semibold); }
.pcard__oos { color: var(--c-danger); font-size: var(--fs-small); }
.pcard__cta { justify-self: stretch; min-height: 54px; }
.pcard__cta--notify { background: var(--c-dark-btn); border-color: var(--c-dark-btn); color: var(--c-white); }
.pcard__cta--notify:hover { background: var(--c-black); }
.pcard__compare { position: absolute; top: calc(100% + 8px); left: 16px; }
@media (hover: none) {
  .pcard__quick { display: none; }
}
</style>
