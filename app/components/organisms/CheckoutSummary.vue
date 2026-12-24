<script setup lang="ts">
import { ref } from 'vue'
import type { CartItem, CartTotals } from '~/types'
import { formatPrice } from '~/utils/format'

withDefaults(defineProps<{ items: CartItem[]; totals: CartTotals; couponCodes?: string[]; compact?: boolean; editable?: boolean }>(), {
  couponCodes: () => [],
  compact: false,
  editable: true,
})
const showDetails = ref(false)
</script>

<template>
  <section class="summary" aria-label="Sipariş özeti">
    <ul v-if="compact" class="summary__items">
      <li v-for="i in (showDetails ? items : items.slice(0, 2))" :key="i.productId" class="summary__item">
        <BaseImage :src="i.image.src" :alt="i.image.alt" ratio="1 / 1" fit="contain" />
        <div>
          <p class="summary__name">{{ i.name }}</p>
          <dl class="summary__mini">
            <div><dt>Fiyat</dt><dd>{{ formatPrice(i.unitPrice) }}</dd></div>
            <div><dt>Miktar</dt><dd>{{ i.quantity }}</dd></div>
          </dl>
          <p class="summary__line">Ara toplam <strong>{{ formatPrice(i.unitPrice * i.quantity) }}</strong></p>
        </div>
      </li>
      <li v-if="items.length > 2 || !showDetails">
        <button type="button" class="summary__toggle" :aria-expanded="showDetails" @click="showDetails = !showDetails">
          {{ showDetails ? 'Detayları gizle' : 'Detayları göster' }} <BaseIcon :name="showDetails ? 'chevron-up' : 'chevron-down'" :size="20" />
        </button>
      </li>
    </ul>
    <table class="summary__table">
      <caption class="visually-hidden">Sipariş toplamları</caption>
      <tbody>
        <tr><th scope="row">Ara toplam</th><td>{{ formatPrice(totals.subtotal) }}</td></tr>
        <tr v-if="totals.discount > 0" class="summary__disc"><th scope="row">İndirim<span v-if="couponCodes.length"> ({{ couponCodes.join(', ') }})</span></th><td>−{{ formatPrice(totals.discount) }}</td></tr>
        <tr><th scope="row">Kargo bedeli</th><td class="summary__free">Ücretsiz</td></tr>
        <tr class="summary__total"><th scope="row">Sipariş Toplamı</th><td>{{ formatPrice(totals.total) }}</td></tr>
      </tbody>
    </table>
    <BaseButton v-if="editable && compact" variant="secondary" block to="/cart">Siparişi Düzenle</BaseButton>
    <div class="summary__pay">
      <h3>Ödeme yöntemleri</h3>
      <ul>
        <li v-for="m in ['VISA', 'MasterCard', 'TROY', 'AMEX']" :key="m" class="summary__pm">{{ m }}</li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.summary { display: grid; gap: 20px; }
.summary__items { display: grid; gap: 0; list-style: none; border: 1px solid var(--c-border); background: var(--c-white); }
.summary__item { display: grid; grid-template-columns: 80px 1fr; gap: 14px; padding: 14px 12px; border-bottom: 1px solid var(--c-border); }
.summary__name { font-size: var(--fs-small); font-weight: var(--fw-medium); line-height: 1.6; }
.summary__mini { display: grid; gap: 2px; margin: 10px 0; font-size: var(--fs-xs); color: var(--c-text-muted); }
.summary__mini div { display: flex; justify-content: space-between; }
.summary__mini dt, .summary__mini dd { margin: 0; }
.summary__line { display: flex; justify-content: space-between; font-size: var(--fs-small); }
.summary__toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 12px; border: 0; background: none; font-size: var(--fs-xs); }
.summary__table { width: 100%; border-collapse: collapse; }
.summary__table th { text-align: left; font-weight: var(--fw-regular); }
.summary__table td { text-align: right; }
.summary__table th, .summary__table td { padding: 6px 0; }
.summary__disc { color: var(--c-blue); }
.summary__free { color: var(--c-blue); }
.summary__total { font-size: 1.25rem; font-weight: var(--fw-medium); color: var(--c-text-strong); }
.summary__total th { font-weight: var(--fw-medium); }
.summary__pay { padding: 16px; border: 1px solid var(--c-border); background: var(--c-white); }
.summary__pay h3 { font-size: var(--fs-small); font-weight: var(--fw-regular); margin-bottom: 12px; }
.summary__pay ul { display: flex; flex-wrap: wrap; gap: 10px; list-style: none; }
.summary__pm { padding: 4px 8px; border: 1px solid var(--c-border-strong); font-size: 11px; font-weight: var(--fw-semibold); letter-spacing: 0.04em; color: var(--c-text-muted); }
</style>
