<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useOrdersStore } from '~/stores/orders'
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useAuthStore } from '~/stores/auth'
import type { Order } from '~/types'
import { formatDate } from '~/utils/format'
import { displayStatus, STATUS_LABELS } from '~/utils/orders'

useSeoMeta({ title: 'Sipariş takibi', robots: 'noindex' })

const auth = useAuthStore()
const orders = useOrdersStore()
const ui = useUiStore()
const { values, errors, touch, validate } = useFormValidation({ orderNumber: '' }, { orderNumber: [rules.required('Sipariş numaranızı girin.')] })
const result = ref<Order | null>(null)
const notFound = ref(false)
const searching = ref(false)

async function search(): Promise<void> {
  if (!validate()) return
  if (!auth.isLoggedIn) {
    ui.openLogin('Siparişinizi görüntülemek için giriş yapın.')
    return
  }
  searching.value = true
  notFound.value = false
  result.value = null
  try {
    await orders.load()
    const q = values.orderNumber.trim().toUpperCase()
    result.value = orders.list.find((o) => o.orderNumber.toUpperCase() === q) ?? null
    notFound.value = !result.value
  } finally {
    searching.value = false
  }
}
</script>

<template>
  <div class="track container container--narrow">
    <h1 class="track__title">Siparişinizi takip edin</h1>
    <p class="track__lead">Sipariş onay ekranında ve e-postanızda yer alan VX- ile başlayan sipariş numarasını girin.</p>
    <form class="track__form" novalidate @submit.prevent="search">
      <FormField label="Sipariş numarası" :error="errors.orderNumber" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.orderNumber" placeholder="VX-20261221-1234" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('orderNumber')" /></template>
      </FormField>
      <BaseButton type="submit" :loading="searching">Sorgula</BaseButton>
    </form>
    <p v-if="notFound" class="track__msg" role="alert">Bu numarayla hesabınıza ait bir sipariş bulunamadı.</p>
    <div v-if="result" class="track__result" role="status">
      <p><strong>{{ result.orderNumber }}</strong> · {{ formatDate(result.createdAt) }}</p>
      <p>Durum: <strong>{{ STATUS_LABELS[displayStatus(result.status, result.createdAt)] }}</strong></p>
      <BaseButton variant="link" :to="`/account/orders/${result.id}`">Sipariş detaylarını görüntüle</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.track { padding-block: 56px 96px; }
.track__title { font-size: var(--fs-h1); }
.track__lead { margin: 16px 0 32px; color: var(--c-text-muted); }
.track__form { display: grid; grid-template-columns: 1fr auto; align-items: end; gap: 16px; }
.track__msg { margin-top: 20px; color: var(--c-danger); }
.track__result { display: grid; gap: 8px; margin-top: 24px; padding: 20px; border: 1px solid var(--c-border); }
@media (max-width: 599px) {
  .track__form { grid-template-columns: 1fr; }
}
</style>
