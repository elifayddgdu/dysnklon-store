<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useCart } from '~/composables/useCart'
import { storeToRefs } from 'pinia'
import { formatPrice } from '~/utils/format'

const ui = useUiStore()
const { isMiniCartOpen } = storeToRefs(ui)
const { items, totals, isEmpty, store } = useCart()

function close(): void {
  ui.closePanel()
}
</script>

<template>
  <AppDrawer :open="isMiniCartOpen" :title="`Sepetiniz (${totals.itemCount})`" @close="close">
    <div v-if="isEmpty" class="mini-cart__empty">
      <BaseIcon name="basket" :size="48" :stroke-width="1.1" />
      <p>Sepetiniz boş.</p>
      <BaseButton variant="secondary" size="sm" to="/products" @click="close">Alışverişe başla</BaseButton>
    </div>
    <ul v-else class="mini-cart__list">
      <li v-for="item in items" :key="item.productId" class="mini-cart__item">
        <NuxtLink :to="`/product/${item.productId}`" class="mini-cart__img" @click="close">
          <BaseImage :src="item.image.src" :alt="item.image.alt" ratio="1 / 1" fit="contain" background="soft" />
        </NuxtLink>
        <div class="mini-cart__info">
          <NuxtLink :to="`/product/${item.productId}`" class="mini-cart__name" @click="close">{{ item.name }}</NuxtLink>
          <p v-if="item.bundleId" class="mini-cart__note">Birlikte al paketi</p>
          <div class="mini-cart__row">
            <QuantitySelector
              :model-value="item.quantity"
              :max="item.maxQuantity"
              :product-name="item.name"
              @update:model-value="store.setQuantity(item.productId, $event)"
              @remove="store.remove(item.productId)"
            />
            <BasePrice :amount="item.unitPrice * item.quantity" :old-amount="item.listPrice * item.quantity" size="sm" />
          </div>
        </div>
      </li>
    </ul>
    <template v-if="!isEmpty" #footer>
      <dl class="mini-cart__totals">
        <div><dt>Ara toplam</dt><dd>{{ formatPrice(totals.subtotal) }}</dd></div>
        <div v-if="totals.discount > 0"><dt>İndirim</dt><dd class="mini-cart__disc">−{{ formatPrice(totals.discount) }}</dd></div>
        <div class="mini-cart__grand"><dt>Toplam</dt><dd>{{ formatPrice(totals.total) }}</dd></div>
      </dl>
      <div class="mini-cart__actions">
        <BaseButton block to="/cart" @click="close">Alışveriş sepetine git</BaseButton>
        <BaseButton variant="link" @click="close">Alışverişe devam edin.</BaseButton>
      </div>
    </template>
  </AppDrawer>
</template>

<style scoped>
.mini-cart__empty { display: grid; justify-items: center; gap: 16px; padding: 48px 0; color: var(--c-text-muted); }
.mini-cart__list { display: grid; gap: 20px; list-style: none; }
.mini-cart__item { display: grid; grid-template-columns: 88px 1fr; gap: 16px; padding-bottom: 20px; border-bottom: 1px solid var(--c-border); }
.mini-cart__name { font-size: var(--fs-small); font-weight: var(--fw-medium); line-height: 1.45; text-decoration: none; color: var(--c-text-strong); }
.mini-cart__name:hover { text-decoration: underline; }
.mini-cart__note { margin-top: 4px; font-size: var(--fs-xs); color: var(--c-blue); }
.mini-cart__row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; }
.mini-cart__totals { display: grid; gap: 6px; margin: 0 0 16px; }
.mini-cart__totals div { display: flex; justify-content: space-between; }
.mini-cart__totals dt, .mini-cart__totals dd { margin: 0; }
.mini-cart__disc { color: var(--c-blue); }
.mini-cart__grand { font-size: 1.125rem; font-weight: var(--fw-semibold); color: var(--c-text-strong); }
.mini-cart__actions { display: grid; justify-items: center; gap: 14px; }
</style>
