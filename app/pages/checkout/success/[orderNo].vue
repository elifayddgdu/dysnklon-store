<script setup lang="ts">
import { useOrdersStore } from '~/stores/orders'
import { onMounted, ref } from 'vue'
import type { Order } from '~/types'
import { formatDate, formatPrice } from '~/utils/format'

definePageMeta({ layout: 'checkout', middleware: ['auth'] })
useSeoMeta({ title: 'Sipariş onayı', robots: 'noindex' })

const route = useRoute()
const orders = useOrdersStore()
const order = ref<Order | null>(null)
const state = ref<'loading' | 'ready' | 'missing' | 'error'>('loading')
const message = ref('')

async function load(): Promise<void> {
  state.value = 'loading'
  try {
    order.value = await orders.get(String(route.params.orderNo))
    state.value = order.value ? 'ready' : 'missing'
  } catch (e) {
    message.value = e instanceof Error ? e.message : 'Sipariş bilgisi alınamadı.'
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="ok container">
    <StateView v-if="state === 'loading'" state="loading" />
    <StateView v-else-if="state === 'error'" state="error" :message="message" @retry="load" />
    <StateView v-else-if="state === 'missing'" state="empty" title="Sipariş bulunamadı" message="Bu sipariş size ait değil veya silinmiş olabilir.">
      <BaseButton to="/account/orders">Siparişlerim</BaseButton>
    </StateView>
    <section v-else-if="order" class="ok__card" aria-labelledby="ok-title">
      <span class="ok__icon" aria-hidden="true"><BaseIcon name="check" :size="40" :stroke-width="2" /></span>
      <h1 id="ok-title" class="ok__title">Siparişiniz alındı. Teşekkürler!</h1>
      <p class="ok__no">Sipariş numaranız: <strong>{{ order.orderNumber }}</strong></p>
      <p class="ok__text">Siparişinizin durumunu "Siparişlerim" sayfasından takip edebilirsiniz.</p>
      <dl class="ok__facts">
        <div><dt>Tarih</dt><dd>{{ formatDate(order.createdAt) }}</dd></div>
        <div><dt>Durum</dt><dd>Hazırlanıyor</dd></div>
        <div><dt>Teslimat</dt><dd>{{ order.shippingAddress.district }} / {{ order.shippingAddress.city }}</dd></div>
        <div><dt>Toplam</dt><dd>{{ formatPrice(order.totals.total) }}</dd></div>
      </dl>
      <div class="ok__actions">
        <BaseButton :to="`/account/orders/${order.id}`">Sipariş detayları</BaseButton>
        <BaseButton variant="secondary" to="/">Alışverişe devam et</BaseButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ok { padding-block: 56px 96px; }
.ok__card { display: grid; justify-items: center; gap: 16px; max-width: 720px; margin: 0 auto; padding: 48px 32px; border: 1px solid var(--c-border); background: var(--c-white); text-align: center; }
.ok__icon { display: grid; place-items: center; width: 80px; height: 80px; border-radius: 50%; background: var(--c-green); color: var(--c-text-strong); }
.ok__title { font-size: var(--fs-h2); }
.ok__no { font-size: 1.125rem; }
.ok__text { max-width: 520px; color: var(--c-text-muted); line-height: 1.6; }
.ok__facts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; width: 100%; margin: 16px 0; padding: 20px 0; border-block: 1px solid var(--c-border); }
.ok__facts dt { font-size: var(--fs-xs); color: var(--c-text-muted); }
.ok__facts dd { margin: 4px 0 0; font-weight: var(--fw-medium); }
.ok__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
@media (max-width: 599px) {
  .ok__facts { grid-template-columns: 1fr 1fr; }
}
</style>
