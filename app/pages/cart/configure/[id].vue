<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { Product } from '~/types'
import { formatPrice } from '~/utils/format'

/** Referanstaki "Hediye Fırsatı" ara sayfası: hediyeli ürün sepete eklendikten sonra hediye seçimi */
const route = useRoute()
const id = computed(() => String(route.params.id))
const api = useApi()
const { store, totals } = useCart()

const { data: product, status, error, refresh } = await useAsyncData(() => `configure:${id.value}`, () => api.get<Product>(`/products/${id.value}`))
const item = computed(() => store.items.find((i) => i.productId === id.value))
const giftValue = computed(() => Number(product.value?.giftNote?.match(/[\d.]+/)?.[0]?.replace(/\./g, '') ?? 0))

useSeoMeta({ title: 'Hediye seçimi', robots: 'noindex' })
</script>

<template>
  <div class="cfg container">
    <ClientOnly>
      <StateView v-if="status === 'pending' && !product" state="loading" />
      <StateView v-else-if="error" state="error" :message="errorMessage(error)" @retry="refresh()" />
      <StateView v-else-if="!item || !product" state="empty" title="Bu ürün sepetinizde değil">
        <BaseButton to="/cart">Sepete git</BaseButton>
      </StateView>
      <div v-else class="cfg__grid">
        <section aria-labelledby="cfg-title">
          <h1 id="cfg-title" class="cfg__title">Hediye Fırsatı</h1>
          <p class="cfg__lead">Hediye ürünlerinizi sepetinize eklemeyi unutmayın.</p>
          <ul class="cfg__gifts">
            <li v-for="g in product.gifts ?? []" :key="g.src" class="cfg__gift" :class="{ 'is-selected': item.giftAccepted }">
              <BaseImage :src="g.src" :alt="g.alt" ratio="4 / 3" fit="contain" background="soft" />
              <div class="cfg__gift-body">
                <h2 class="cfg__gift-name">Hediye aksesuar</h2>
                <p>{{ product.giftNote }}</p>
                <p class="cfg__gift-price"><del>Satış fiyatı: {{ formatPrice(giftValue) }}</del> <strong>Ücretsiz</strong></p>
              </div>
              <BaseButton block :variant="item.giftAccepted ? 'outline' : 'dark'" :aria-pressed="item.giftAccepted" @click="store.setGiftAccepted(item.productId, !item.giftAccepted)">
                {{ item.giftAccepted ? 'Seçildi ✓ (kaldır)' : 'Ürün Seçin' }}
              </BaseButton>
            </li>
          </ul>
        </section>
        <aside class="cfg__side" aria-label="Sepetinizdekiler">
          <h2 class="cfg__title cfg__title--sm">Sepetinizdekiler</h2>
          <p class="cfg__lead">Seçimlerinizi buradan görebilirsiniz</p>
          <div class="cfg__item">
            <BaseImage :src="item.image.src" :alt="item.image.alt" ratio="1 / 1" fit="contain" />
            <div>
              <p class="cfg__name">{{ item.name }}</p>
              <p class="cfg__price">Fiyat <strong>{{ formatPrice(item.unitPrice) }}</strong></p>
            </div>
          </div>
          <p class="cfg__count">{{ item.giftAccepted ? 1 : 0 }}/{{ product.gifts?.length ?? 1 }} ürün seçildi</p>
          <p class="cfg__total">Toplam <strong>{{ formatPrice(totals.total) }}</strong></p>
          <BaseButton block to="/cart">Alışveriş Sepetine Git</BaseButton>
        </aside>
      </div>
    </ClientOnly>
  </div>
</template>

<style scoped>
.cfg { padding-block: 40px 80px; }
.cfg__grid { display: grid; grid-template-columns: minmax(0, 2.2fr) minmax(260px, 1fr); gap: 32px; }
.cfg__title { font-size: 1.75rem; font-weight: var(--fw-light); }
.cfg__title--sm { font-size: 1.5rem; }
.cfg__lead { margin: 16px 0 24px; font-weight: var(--fw-medium); color: var(--c-text-strong); }
.cfg__gifts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px; list-style: none; }
.cfg__gift { display: grid; border: 1px solid var(--c-border); background: var(--c-white); }
.cfg__gift.is-selected { border-color: var(--c-text-strong); }
.cfg__gift-body { display: grid; gap: 8px; padding: 20px; }
.cfg__gift-name { font-size: 1.125rem; font-weight: var(--fw-regular); }
.cfg__gift-price del { color: var(--c-text-muted); }
.cfg__gift-price strong { display: block; color: var(--c-blue); font-size: 1.375rem; font-weight: var(--fw-regular); }
.cfg__side { display: grid; gap: 16px; align-content: start; }
.cfg__item { display: grid; grid-template-columns: 90px 1fr; gap: 16px; padding: 16px; border: 1px solid var(--c-border); background: var(--c-white); }
.cfg__name { font-size: 1.0625rem; line-height: 1.5; }
.cfg__price { margin-top: 12px; font-size: var(--fs-small); }
.cfg__count { color: var(--c-blue); }
.cfg__total { display: flex; justify-content: space-between; font-size: 1.125rem; }
@media (max-width: 1023px) {
  .cfg__grid { grid-template-columns: 1fr; }
}
@media (max-width: 599px) {
  .cfg__gifts { grid-template-columns: 1fr; }
}
</style>
