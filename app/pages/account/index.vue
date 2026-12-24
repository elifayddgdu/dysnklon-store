<script setup lang="ts">
import { useOrdersStore } from '~/stores/orders'
import { useFavoritesStore } from '~/stores/favorites'
import { useBackend } from '~/composables/useBackend'
import { useAuth } from '~/composables/useAuth'
import { useAddressesStore } from '~/stores/addresses'
import { computed, onMounted } from 'vue'
import { formatDate, formatPrice } from '~/utils/format'
import { displayStatus, STATUS_LABELS } from '~/utils/orders'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Hesabım', robots: 'noindex' })

const { displayName, user } = useAuth()
const orders = useOrdersStore()
const favorites = useFavoritesStore()
const addresses = useAddressesStore()
onMounted(() => Promise.allSettled([orders.load(), addresses.load()]))
const lastOrder = computed(() => orders.list[0] ?? null)
const isLocal = computed(() => useBackend().mode === 'local')
</script>

<template>
  <div class="acc">
    <h1 class="acc__title">Hesabım</h1>
    <p class="acc__lead">Hoş geldiniz, {{ displayName }} ({{ user?.email }})</p>
    <p v-if="isLocal" class="acc__demo" role="note"><BaseIcon name="info" :size="18" /> Demo modu: verileriniz bu tarayıcıda saklanıyor. Firebase yapılandırıldığında Firestore kullanılır.</p>
    <ul class="acc__tiles">
      <li><NuxtLink to="/account/orders" class="acc__tile"><BaseIcon name="basket" :size="32" /><strong>{{ orders.list.length }}</strong><span>Sipariş</span></NuxtLink></li>
      <li><NuxtLink to="/account/favorites" class="acc__tile"><BaseIcon name="heart" :size="32" /><strong>{{ favorites.count }}</strong><span>Favori ürün</span></NuxtLink></li>
      <li><NuxtLink to="/account/addresses" class="acc__tile"><BaseIcon name="location" :size="32" /><strong>{{ addresses.list.length }}</strong><span>Kayıtlı adres</span></NuxtLink></li>
    </ul>
    <section class="acc__card" aria-labelledby="acc-last">
      <h2 id="acc-last" class="acc__h2">Son siparişiniz</h2>
      <StateView v-if="orders.loading" state="loading" />
      <StateView v-else-if="orders.error" state="error" :message="orders.error" @retry="orders.load()" />
      <StateView v-else-if="!lastOrder" state="empty" icon="basket" title="Henüz siparişiniz yok" message="Siparişleriniz burada listelenecek.">
        <BaseButton size="sm" to="/products">Ürünleri keşfet</BaseButton>
      </StateView>
      <NuxtLink v-else :to="`/account/orders/${lastOrder.id}`" class="acc__order">
        <span><strong>{{ lastOrder.orderNumber }}</strong> · {{ formatDate(lastOrder.createdAt) }}</span>
        <span>{{ STATUS_LABELS[displayStatus(lastOrder.status, lastOrder.createdAt)] }}</span>
        <span>{{ formatPrice(lastOrder.totals.total) }}</span>
      </NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.acc { display: grid; gap: 24px; }
.acc__title { font-size: var(--fs-h1); }
.acc__lead { color: var(--c-text-muted); }
.acc__demo { display: flex; gap: 8px; padding: 12px 14px; background: var(--c-blue-soft); color: var(--c-blue); font-size: var(--fs-small); }
.acc__tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; list-style: none; }
.acc__tile { display: grid; justify-items: start; gap: 8px; padding: 24px; border: 1px solid var(--c-border); background: var(--c-white); color: var(--c-text-strong); text-decoration: none; }
.acc__tile:hover { border-color: var(--c-text-strong); }
.acc__tile strong { font-size: 2rem; font-weight: var(--fw-light); }
.acc__card { padding: 24px; border: 1px solid var(--c-border); background: var(--c-white); }
.acc__h2 { margin-bottom: 16px; font-size: 1.375rem; }
.acc__order { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding: 16px; border: 1px solid var(--c-border); color: var(--c-text-strong); text-decoration: none; }
.acc__order:hover { background: var(--c-bg-soft); }
@media (max-width: 599px) {
  .acc__tiles { grid-template-columns: 1fr; }
}
</style>
