<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'
import { useConfirm } from '~/composables/useConfirm'
import { useCart } from '~/composables/useCart'
import { useAuthStore } from '~/stores/auth'
import { ref } from 'vue'
import { formatPrice } from '~/utils/format'

definePageMeta({ layout: 'minimal' })
useSeoMeta({ title: 'Alışveriş Sepeti', robots: 'noindex' })

const { items, totals, isEmpty, couponCodes, store } = useCart()
const { confirm } = useConfirm()
const toast = useToast()
const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()

const couponOpen = ref(false)
const couponInput = ref('')
const couponMsg = ref<{ ok: boolean; text: string } | null>(null)

function applyCoupon(): void {
  const r = store.applyCoupon(couponInput.value)
  couponMsg.value = { ok: r.ok, text: r.message }
  if (r.ok) couponInput.value = ''
}

async function remove(productId: string, name: string, bundled: boolean): Promise<void> {
  const ok = await confirm({
    title: 'Ürünü kaldır',
    message: bundled ? `"${name}" sepetten kaldırılsın mı? Paketteki diğer ürünün birlikte al indirimi de kalkacaktır.` : `"${name}" sepetinizden kaldırılsın mı?`,
    confirmLabel: 'Kaldır',
    danger: true,
  })
  if (ok) {
    store.remove(productId)
    toast.info('Ürün sepetinizden kaldırıldı.')
  }
}

async function clearCart(): Promise<void> {
  if (await confirm({ title: 'Sepeti temizle', message: 'Sepetinizdeki tüm ürünler kaldırılacak. Emin misiniz?', confirmLabel: 'Sepeti temizle', danger: true })) {
    store.clear()
    toast.info('Sepetiniz temizlendi.')
  }
}

function checkout(): void {
  if (!auth.isLoggedIn) {
    void router.push({ path: '/login', query: { redirect: '/checkout' } })
    return
  }
  void router.push('/checkout')
}

const infoItems = [
  { title: 'Vade farksız 9 taksit fırsatı*', body: 'Anlaşmalı kredi kartlarıyla 9 aya varan vade farksız taksit seçeneği.' },
  { title: 'Garanti koşulları', body: 'Tüm makineler 2 yıl üretici garantisi kapsamındadır. Ayrıntılar için Garanti koşulları sayfasına bakabilirsiniz.' },
  { title: 'Teslimat bilgisi', body: 'Siparişler 1–3 iş günü içinde ücretsiz kargo ile gönderilir.' },
]
</script>

<template>
  <div class="cart container">
    <ClientOnly>
      <template #fallback><StateView state="loading" title="Sepetiniz yükleniyor…" /></template>
      <StateView v-if="!store.loaded" state="loading" title="Sepetiniz yükleniyor…" />
      <div v-else-if="isEmpty" class="cart__empty">
        <h1 class="cart__empty-title">Sepetinizde ürün mevcut değil.</h1>
        <NuxtLink to="/" class="cart__empty-cta">Alışverişe devam edin. <BaseIcon name="arrow-right" :size="18" /></NuxtLink>
      </div>
      <div v-else class="cart__grid">
        <section class="cart__main" aria-labelledby="cart-title">
          <div class="cart__head">
            <h1 id="cart-title" class="cart__title">Sepetiniz ({{ totals.itemCount }})</h1>
            <NuxtLink to="/" class="cart__continue">Alışverişe devam edin.</NuxtLink>
          </div>
          <p v-if="store.lastSyncError" class="cart__sync" role="alert">{{ store.lastSyncError }}</p>
          <ul class="cart__items">
            <li v-for="item in items" :key="item.productId">
              <CartItem
                :item="item"
                :product-code="item.code"
                :note="item.contentsNote"
                @update:quantity="store.setQuantity(item.productId, $event)"
                @remove="remove(item.productId, item.name, !!item.bundleId)"
              >
                <template #notes>
                  <p v-if="item.bundleId" class="cart__tag cart__tag--blue"><BaseIcon name="gift" :size="18" /> Birlikte al paketi fiyatı uygulandı</p>
                  <p v-if="item.couponCode && !item.bundleId" class="cart__tag cart__tag--olive">
                    <BaseIcon name="clock" :size="18" />
                    <span v-if="couponCodes.includes(item.couponCode)">{{ item.couponCode }} kuponu uygulandı</span>
                    <span v-else>Kupon kodu <strong>{{ item.couponCode }}</strong> ile sepette {{ formatPrice(item.couponPrice ?? item.unitPrice) }}</span>
                  </p>
                  <p v-if="item.giftNote" class="cart__tag cart__tag--blue">
                    <BaseIcon name="gift" :size="18" />
                    <span v-if="item.giftAccepted">Hediye eklendi (ücretsiz)</span>
                    <NuxtLink v-else :to="`/cart/configure/${item.productId}`">Hediyenizi seçin: {{ item.giftNote }}</NuxtLink>
                  </p>
                </template>
                <template #details>
                  <AccordionItem title="Kutu içeriği" size="sm" :bordered="false" class="cart__box">
                    <p>{{ item.contentsNote ?? 'Ana gövde ve kullanım kılavuzu' }}</p>
                  </AccordionItem>
                </template>
              </CartItem>
            </li>
          </ul>
          <BaseButton variant="link" class="cart__clear" @click="clearCart">Sepeti temizle</BaseButton>

          <h2 class="cart__subtitle">Ödeme ve Sipariş Detayları</h2>
          <AccordionItem v-for="info in infoItems" :key="info.title" :title="info.title">
            <p class="cart__info">{{ info.body }}</p>
          </AccordionItem>
        </section>

        <aside class="cart__side" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title" class="cart__title">Sipariş Detayı</h2>
          <p class="cart__ship"><BaseIcon name="check" :size="20" /> Ücretsiz kargo</p>
          <div class="cart__coupon">
            <button type="button" class="cart__coupon-toggle" :aria-expanded="couponOpen" aria-controls="coupon-panel" @click="couponOpen = !couponOpen">
              İndirim kodunuz var mı? <BaseIcon :name="couponOpen ? 'minus' : 'plus'" :size="22" />
            </button>
            <form v-show="couponOpen" id="coupon-panel" class="cart__coupon-form" @submit.prevent="applyCoupon">
              <label for="coupon" class="visually-hidden">İndirim kodu</label>
              <BaseInput id="coupon" v-model="couponInput" placeholder="Kodu girin" autocomplete="off" />
              <BaseButton type="submit" variant="dark" size="sm">Uygula</BaseButton>
            </form>
            <p v-if="couponMsg" class="cart__coupon-msg" :class="couponMsg.ok ? 'is-ok' : 'is-err'" role="status">{{ couponMsg.text }}</p>
            <ul v-if="couponCodes.length" class="cart__codes">
              <li v-for="c in couponCodes" :key="c">{{ c }} <button type="button" :aria-label="`${c} kodunu kaldır`" @click="store.removeCoupon(c)"><BaseIcon name="close" :size="16" /></button></li>
            </ul>
          </div>
          <table class="cart__totals">
            <caption class="visually-hidden">Toplam</caption>
            <tbody>
              <tr><th scope="row">Ara toplam</th><td>{{ formatPrice(totals.subtotal) }}</td></tr>
              <tr v-if="totals.discount > 0" class="cart__disc"><th scope="row">İndirim</th><td>−{{ formatPrice(totals.discount) }}</td></tr>
              <tr class="cart__grand"><th scope="row">Sipariş Toplamı</th><td aria-live="polite">{{ formatPrice(totals.total) }}</td></tr>
            </tbody>
          </table>
          <BaseButton block icon-right="arrow-right" @click="checkout">Alışverişi tamamla</BaseButton>
          <p v-if="!auth.isLoggedIn" class="cart__login">Sipariş vermek için <button type="button" @click="ui.openLogin('Siparişi tamamlamak için giriş yapın.')">giriş yapın</button> veya <NuxtLink to="/register?redirect=/checkout">üye olun</NuxtLink>.</p>
          <p class="cart__secure"><BaseIcon name="lock" :size="18" /> Güvenli alışveriş</p>
          <ul class="cart__cards"><li v-for="m in ['VISA', 'MasterCard', 'TROY', 'AMEX']" :key="m">{{ m }}</li></ul>
          <p class="cart__sim">Ödeme alınmaz, kart bilgisi istenmez.</p>
        </aside>
      </div>
    </ClientOnly>
  </div>
</template>

<style scoped>
.cart__empty { display: grid; justify-items: center; gap: 32px; margin-inline: calc(50% - 50vw); padding: 64px var(--gutter) 62px; background: var(--c-bg-soft); text-align: center; }
.cart__empty-title { font-size: 1.75rem; font-weight: var(--fw-medium); color: var(--c-text); }
.cart__empty-cta { display: inline-flex; align-items: center; gap: 12px; min-height: 40px; padding: 8px 16px; border-radius: 4px; background: var(--c-text); color: var(--c-white); font-weight: var(--fw-medium); text-decoration: none; }
.cart__empty-cta:hover { background: var(--c-text-strong); }
.cart:has(.cart__empty) { padding-top: 0; }
.cart { padding-block: 40px 80px; max-width: calc(var(--container-cart) + var(--gutter) * 2); }
.cart__grid { display: grid; grid-template-columns: minmax(0, 627fr) minmax(300px, 378fr); gap: 77px; }
.cart__head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
.cart__title { font-size: 1.75rem; font-weight: var(--fw-light); }
.cart__continue { font-size: var(--fs-small); text-underline-offset: 3px; }
.cart__sync { margin-bottom: 12px; color: var(--c-danger); font-size: var(--fs-small); }
.cart__items { display: grid; gap: 16px; list-style: none; }
.cart__tag { display: flex; align-items: flex-start; gap: 6px; margin-top: 10px; font-size: var(--fs-small); line-height: 1.5; }
.cart__tag--blue, .cart__tag--blue a { color: var(--c-blue); }
.cart__tag--olive { color: var(--c-olive); }
.cart__box { border-top: 1px solid var(--c-border); }
.cart__clear { margin-top: 16px; font-size: var(--fs-small); }
.cart__subtitle { margin: 48px 0 12px; font-size: 1.75rem; font-weight: var(--fw-light); }
.cart__info { line-height: 1.6; font-size: var(--fs-small); }
.cart__side { display: grid; gap: 20px; align-content: start; }
.cart__ship { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border: 1px solid var(--c-border-strong); background: var(--c-white); color: var(--c-success); }
.cart__coupon { border-top: 1px solid var(--c-border); border-bottom: 1px solid var(--c-border); }
.cart__coupon-toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 16px 0; border: 0; background: none; font-size: var(--fs-small); }
.cart__coupon-form { display: flex; gap: 8px; padding-bottom: 14px; }
.cart__coupon-form :deep(.base-input) { flex: 1; min-height: 44px; }
.cart__coupon-form :deep(.base-input__field) { min-height: 42px; }
.cart__coupon-msg { padding-bottom: 12px; font-size: var(--fs-small); }
.cart__coupon-msg.is-ok { color: var(--c-success); }
.cart__coupon-msg.is-err { color: var(--c-danger); }
.cart__codes { display: flex; flex-wrap: wrap; gap: 6px; padding-bottom: 14px; list-style: none; }
.cart__codes li { display: inline-flex; align-items: center; gap: 6px; padding: 4px 8px; background: var(--c-blue-soft); color: var(--c-blue); font-size: var(--fs-xs); }
.cart__codes button { display: grid; padding: 0; border: 0; background: none; color: inherit; }
.cart__totals { width: 100%; border-collapse: collapse; }
.cart__totals th { text-align: left; font-weight: var(--fw-regular); }
.cart__totals td { text-align: right; }
.cart__totals th, .cart__totals td { padding: 6px 0; font-size: var(--fs-small); }
.cart__disc { color: var(--c-blue); }
.cart__grand th, .cart__grand td { padding-top: 10px; font-size: 1.25rem; font-weight: var(--fw-medium); color: var(--c-text-strong); }
.cart__login { font-size: var(--fs-small); text-align: center; }
.cart__login button { padding: 0; border: 0; background: none; text-decoration: underline; color: inherit; }
.cart__secure { display: flex; justify-content: center; align-items: center; gap: 6px; font-size: var(--fs-small); }
.cart__cards { display: flex; justify-content: center; gap: 8px; list-style: none; }
.cart__cards li { padding: 4px 8px; border: 1px solid var(--c-border-strong); background: var(--c-white); font-size: 11px; font-weight: var(--fw-semibold); color: var(--c-text-muted); }
.cart__sim { font-size: var(--fs-xs); color: var(--c-text-muted); text-align: center; }
@media (max-width: 1023px) {
  .cart__grid { grid-template-columns: 1fr; gap: 40px; }
}
</style>
