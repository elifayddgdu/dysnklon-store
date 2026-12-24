<script setup lang="ts">
import { useOrdersStore } from '~/stores/orders'
import { onMounted, ref } from 'vue'
import type { Order, OrderStatus } from '~/types'
import { formatDate, formatPrice } from '~/utils/format'
import { displayStatus, PAYMENT_LABELS, STATUS_LABELS } from '~/utils/orders'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Sipariş detayı', robots: 'noindex' })

const route = useRoute()
const orders = useOrdersStore()
const order = ref<Order | null>(null)
const state = ref<'loading' | 'ready' | 'missing' | 'error'>('loading')
const message = ref('')
const steps: OrderStatus[] = ['preparing', 'shipped', 'delivered']

async function load(): Promise<void> {
  state.value = 'loading'
  try {
    order.value = await orders.get(String(route.params.id))
    state.value = order.value ? 'ready' : 'missing'
  } catch (e) {
    message.value = e instanceof Error ? e.message : 'Sipariş yüklenemedi.'
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="od">
    <NuxtLink to="/account/orders" class="od__back">← Siparişlerim</NuxtLink>
    <StateView v-if="state === 'loading'" state="loading" />
    <StateView v-else-if="state === 'error'" state="error" :message="message" @retry="load" />
    <StateView v-else-if="state === 'missing'" state="empty" title="Sipariş bulunamadı" message="Bu sipariş hesabınıza ait değil veya mevcut değil." />
    <template v-else-if="order">
      <h1 class="od__title">Sipariş {{ order.orderNumber }}</h1>
      <p class="od__date">{{ formatDate(order.createdAt) }} tarihinde verildi</p>
      <ol class="od__track" aria-label="Sipariş durumu">
        <li v-for="s in steps" :key="s" :class="{ 'is-done': steps.indexOf(s) <= steps.indexOf(displayStatus(order.status, order.createdAt)) }">
          <span class="od__dot" aria-hidden="true" />{{ STATUS_LABELS[s] }}
        </li>
      </ol>
      <div class="od__grid">
        <section class="od__card" aria-labelledby="od-items">
          <h2 id="od-items" class="od__h2">Ürünler</h2>
          <ul class="od__items">
            <li v-for="i in order.items" :key="i.productId" class="od__item">
              <BaseImage :src="i.image.src" :alt="i.image.alt" ratio="1 / 1" fit="contain" background="soft" />
              <div>
                <NuxtLink :to="`/product/${i.productId}`">{{ i.name }}</NuxtLink>
                <p class="od__muted">Ürün kodu: {{ i.code }} · {{ i.quantity }} adet</p>
                <p v-if="i.giftAccepted" class="od__muted">Hediye: {{ i.giftNote }}</p>
              </div>
              <strong>{{ formatPrice(i.unitPrice * i.quantity) }}</strong>
            </li>
          </ul>
        </section>
        <div class="od__side">
          <section class="od__card" aria-labelledby="od-sum">
            <h2 id="od-sum" class="od__h2">Ödeme özeti</h2>
            <dl class="od__dl">
              <div><dt>Ara toplam</dt><dd>{{ formatPrice(order.totals.subtotal) }}</dd></div>
              <div v-if="order.totals.discount"><dt>İndirim</dt><dd>−{{ formatPrice(order.totals.discount) }}</dd></div>
              <div><dt>Kargo</dt><dd>Ücretsiz</dd></div>
              <div class="od__total"><dt>Toplam</dt><dd>{{ formatPrice(order.totals.total) }}</dd></div>
              <div><dt>Ödeme</dt><dd>{{ PAYMENT_LABELS[order.paymentMethod] }}</dd></div>
            </dl>
          </section>
          <section class="od__card" aria-labelledby="od-addr">
            <h2 id="od-addr" class="od__h2">Teslimat adresi</h2>
            <address class="od__addr">
              {{ order.shippingAddress.firstName }} {{ order.shippingAddress.lastName }}<br>
              {{ order.shippingAddress.neighbourhood }}, {{ order.shippingAddress.street }}<br>
              {{ order.shippingAddress.postalCode }} {{ order.shippingAddress.district }} / {{ order.shippingAddress.city }}<br>
              +90 {{ order.contactPhone }} · {{ order.contactEmail }}
            </address>
            <p class="od__muted">{{ order.deliveryOption === 'express' ? 'Hızlı teslimat' : 'Standart teslimat' }}</p>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.od { display: grid; gap: 20px; }
.od__back { font-size: var(--fs-small); }
.od__title { font-size: var(--fs-h2); }
.od__date, .od__muted { color: var(--c-text-muted); font-size: var(--fs-small); }
.od__track { display: grid; grid-template-columns: repeat(3, 1fr); list-style: none; padding: 20px; border: 1px solid var(--c-border); background: var(--c-white); }
.od__track li { display: flex; align-items: center; gap: 10px; color: var(--c-text-muted); font-size: var(--fs-small); }
.od__track li.is-done { color: var(--c-text-strong); font-weight: var(--fw-medium); }
.od__dot { width: 14px; height: 14px; border: 2px solid currentColor; border-radius: 50%; }
.od__track li.is-done .od__dot { background: var(--c-green); border-color: var(--c-green); }
.od__grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(260px, 1fr); gap: 20px; align-items: start; }
.od__side { display: grid; gap: 20px; }
.od__card { padding: 24px; border: 1px solid var(--c-border); background: var(--c-white); }
.od__h2 { margin-bottom: 16px; font-size: 1.25rem; }
.od__items { display: grid; gap: 16px; list-style: none; }
.od__item { display: grid; grid-template-columns: 72px 1fr auto; gap: 16px; align-items: start; }
.od__dl { display: grid; gap: 8px; }
.od__dl div { display: flex; justify-content: space-between; gap: 12px; font-size: var(--fs-small); }
.od__dl dt, .od__dl dd { margin: 0; }
.od__total { padding-top: 8px; border-top: 1px solid var(--c-border); font-size: 1.125rem !important; font-weight: var(--fw-medium); }
.od__addr { font-style: normal; line-height: 1.7; font-size: var(--fs-small); }
@media (max-width: 1023px) {
  .od__grid { grid-template-columns: 1fr; }
}
</style>
