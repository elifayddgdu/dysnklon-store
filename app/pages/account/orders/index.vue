<script setup lang="ts">
import { useOrdersStore } from '~/stores/orders'
import { onMounted } from 'vue'
import { formatDate, formatPrice } from '~/utils/format'
import { displayStatus, STATUS_LABELS } from '~/utils/orders'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Siparişlerim', robots: 'noindex' })

const orders = useOrdersStore()
onMounted(() => orders.load())
</script>

<template>
  <div class="ord">
    <h1 class="ord__title">Siparişlerim</h1>
    <StateView v-if="orders.loading" state="loading" title="Siparişleriniz yükleniyor…" />
    <StateView v-else-if="orders.error" state="error" :message="orders.error" @retry="orders.load()" />
    <StateView v-else-if="!orders.list.length" state="empty" icon="basket" title="Henüz siparişiniz yok" message="Verdiğiniz siparişler burada listelenir.">
      <BaseButton to="/products">Alışverişe başla</BaseButton>
    </StateView>
    <table v-else class="ord__table">
      <caption class="visually-hidden">Sipariş geçmişi</caption>
      <thead>
        <tr><th scope="col">Sipariş no</th><th scope="col">Tarih</th><th scope="col">Ürün</th><th scope="col">Durum</th><th scope="col">Toplam</th><th scope="col"><span class="visually-hidden">İşlem</span></th></tr>
      </thead>
      <tbody>
        <tr v-for="o in orders.list" :key="o.id">
          <td data-label="Sipariş no"><strong>{{ o.orderNumber }}</strong></td>
          <td data-label="Tarih">{{ formatDate(o.createdAt) }}</td>
          <td data-label="Ürün">{{ o.totals.itemCount }} adet</td>
          <td data-label="Durum"><span class="ord__status" :class="`is-${displayStatus(o.status, o.createdAt)}`">{{ STATUS_LABELS[displayStatus(o.status, o.createdAt)] }}</span></td>
          <td data-label="Toplam">{{ formatPrice(o.totals.total) }}</td>
          <td><NuxtLink :to="`/account/orders/${o.id}`">Detaylar<span class="visually-hidden">: {{ o.orderNumber }}</span></NuxtLink></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.ord { display: grid; gap: 24px; }
.ord__title { font-size: var(--fs-h1); }
.ord__table { width: 100%; border-collapse: collapse; background: var(--c-white); border: 1px solid var(--c-border); }
.ord__table th, .ord__table td { padding: 16px; border-bottom: 1px solid var(--c-border); text-align: left; font-size: var(--fs-small); }
.ord__table th { font-weight: var(--fw-medium); background: var(--c-bg-soft); }
.ord__status { display: inline-block; padding: 4px 10px; font-size: var(--fs-xs); background: var(--c-blue-soft); color: var(--c-blue); }
.ord__status.is-shipped { background: #fff4d6; color: var(--c-olive); }
.ord__status.is-delivered { background: #e6f4ea; color: var(--c-success); }
.ord__status.is-cancelled { background: #fdecea; color: var(--c-danger); }
@media (max-width: 767px) {
  .ord__table thead { display: none; }
  .ord__table tr { display: grid; padding: 12px 0; border-bottom: 1px solid var(--c-border); }
  .ord__table td { display: flex; justify-content: space-between; gap: 12px; padding: 6px 16px; border: 0; }
  .ord__table td[data-label]::before { content: attr(data-label); color: var(--c-text-muted); }
}
</style>
