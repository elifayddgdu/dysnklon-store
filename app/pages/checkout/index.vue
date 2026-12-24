<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useOrdersStore } from '~/stores/orders'
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useCart } from '~/composables/useCart'
import { useAuthStore } from '~/stores/auth'
import { useAddressesStore } from '~/stores/addresses'
import { computed, onMounted, ref, watch } from 'vue'
import type { Address, AddressInput, DeliveryOption, PaymentMethod } from '~/types'

definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty'] })
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })

const auth = useAuthStore()
const addresses = useAddressesStore()
const orders = useOrdersStore()
const { items, totals, couponCodes } = useCart()
const toast = useToast()
const router = useRouter()

type Step = 1 | 2 | 3
const step = ref<Step>(1)

// Adım 1: iletişim + adres
const contact = useFormValidation(
  { email: auth.user?.email ?? '', phone: auth.profile?.phone ?? '' },
  { email: [rules.required('E-posta adresinizi girin.'), rules.email()], phone: [rules.required('Telefon numaranızı girin.'), rules.phoneTR()] },
)
const phoneDigits = ref((auth.profile?.phone ?? '').replace(/\D/g, '').replace(/^5/, ''))
watch(phoneDigits, (d) => (contact.values.phone = d ? `5${d.replace(/\D/g, '').slice(0, 9)}` : ''))
const selectedAddressId = ref<string | null>(null)
const addressModal = ref<{ open: boolean; address: Address | null }>({ open: false, address: null })
const savingInline = ref(false)

onMounted(async () => {
  await addresses.load()
  selectedAddressId.value = addresses.defaultAddress?.id ?? null
})
const selectedAddress = computed(() => addresses.list.find((a) => a.id === selectedAddressId.value) ?? null)

async function saveInlineAddress(value: AddressInput): Promise<void> {
  savingInline.value = true
  try {
    const saved = await addresses.save({ ...value, isDefault: true })
    selectedAddressId.value = saved.id
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Adres kaydedilemedi.')
  } finally {
    savingInline.value = false
  }
}

function completeStep1(): void {
  if (!contact.validate()) return
  if (!selectedAddress.value) {
    toast.error('Lütfen bir teslimat adresi seçin veya ekleyin.')
    return
  }
  step.value = 2
}

// Adım 2: teslimat seçeneği
const delivery = ref<DeliveryOption>('standard')
// Adım 3: ödeme yöntemi (simülasyon)
const payment = ref<PaymentMethod>('card-demo')
const acceptTerms = ref(false)
const termsError = ref<string | null>(null)
const placing = ref(false)

const paymentLabels: Record<PaymentMethod, string> = {
  'card-demo': 'Kredi / banka kartı (demo — kart bilgisi istenmez)',
  'bank-transfer': 'Havale / EFT',
  'cash-on-delivery': 'Kapıda ödeme',
}

async function placeOrder(): Promise<void> {
  termsError.value = acceptTerms.value ? null : 'Devam etmek için mesafeli satış sözleşmesini onaylayın.'
  if (termsError.value || !selectedAddress.value) return
  placing.value = true
  try {
    const { id: _id, userId: _u, ...shippingAddress } = selectedAddress.value
    const order = await orders.placeOrder({
      contactEmail: contact.values.email.trim(),
      contactPhone: contact.values.phone,
      shippingAddress,
      deliveryOption: delivery.value,
      paymentMethod: payment.value,
    })
    await router.replace(`/checkout/success/${order.id}`)
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.')
  } finally {
    placing.value = false
  }
}
</script>

<template>
  <div class="co container">
    <h1 class="co__title">Ödeme</h1>
    <div class="co__grid">
      <div class="co__steps">
        <!-- 1. Teslimat bilgileri -->
        <section class="co__card" aria-labelledby="co-s1">
          <StepHeader id="co-s1" :step="1" title="Teslimat Bilgileri" :state="step === 1 ? 'active' : 'done'" @edit="step = 1" />
          <div v-if="step === 1" class="co__body">
            <h3 class="co__h3">Lütfen bilgilerinizi girin</h3>
            <p class="co__req">*Doldurulması zorunlu alanlar</p>
            <div class="co__two">
              <FormField label="E-posta adresi" :error="contact.errors.value.email" required>
                <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="contact.values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" @blur="contact.touch('email')" /></template>
              </FormField>
              <FormField label="Cep telefonu numarası" :error="contact.errors.value.phone" required>
                <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="phoneDigits" type="tel" prefix="+90 5" inputmode="numeric" maxlength="9" :invalid="invalid" :aria-describedby="describedBy" @blur="contact.touch('phone')" /></template>
              </FormField>
            </div>

            <h3 class="co__h3">Teslimat Adresi</h3>
            <p class="co__hint">Lütfen siparişinizin sorunsuz teslim edilebilmesi için adresinizin doğru ve tam girildiğinden emin olunuz.</p>
            <StateView v-if="addresses.loading" state="loading" title="Adresleriniz yükleniyor…" />
            <p v-else-if="addresses.error" class="co__err" role="alert">{{ addresses.error }}</p>
            <template v-else-if="addresses.list.length">
              <ul class="co__addresses" role="radiogroup" aria-label="Teslimat adresi">
                <li v-for="a in addresses.list" :key="a.id">
                  <AddressCard :address="a" selectable :selected="a.id === selectedAddressId" @select="selectedAddressId = a.id" @edit="addressModal = { open: true, address: a }" @remove="addresses.remove(a.id)" />
                </li>
              </ul>
              <BaseButton variant="outline" size="sm" icon-left="plus" @click="addressModal = { open: true, address: null }">Yeni adres ekle</BaseButton>
            </template>
            <AddressForm v-else :initial="{ firstName: auth.displayName.split(' ')[0] ?? '', lastName: auth.displayName.split(' ').slice(1).join(' ') }" :loading="savingInline" :show-default="false" submit-label="Adresi kaydet ve kullan" @submit="saveInlineAddress">
              <template #actions><span /></template>
            </AddressForm>
            <BaseButton class="co__next" block @click="completeStep1">Teslimat seçeneklerine devam edin</BaseButton>
          </div>
          <div v-else-if="selectedAddress" class="co__recap">
            <p>{{ contact.values.email }} · +90 {{ contact.values.phone }}</p>
            <p>{{ selectedAddress.firstName }} {{ selectedAddress.lastName }}, {{ selectedAddress.neighbourhood }}, {{ selectedAddress.street }}, {{ selectedAddress.district }} / {{ selectedAddress.city }}</p>
          </div>
        </section>

        <!-- 2. Teslimat seçenekleri -->
        <section class="co__card" aria-labelledby="co-s2">
          <StepHeader id="co-s2" :step="2" title="Teslimat Seçenekleri" :state="step === 2 ? 'active' : step > 2 ? 'done' : 'upcoming'" @edit="step = 2" />
          <div v-if="step === 2" class="co__body">
            <fieldset class="co__options">
              <legend class="visually-hidden">Teslimat seçeneği</legend>
              <label class="co__option" :class="{ 'is-selected': delivery === 'standard' }">
                <BaseRadio v-model="delivery" name="delivery" value="standard"><strong>Standart teslimat — Ücretsiz</strong><br><small>1–3 iş günü içinde kargoya verilir</small></BaseRadio>
              </label>
              <label class="co__option" :class="{ 'is-selected': delivery === 'express' }">
                <BaseRadio v-model="delivery" name="delivery" value="express"><strong>Hızlı teslimat — Ücretsiz</strong><br><small>İstanbul, Ankara ve İzmir merkez ilçelerinde ertesi iş günü</small></BaseRadio>
              </label>
            </fieldset>
            <BaseButton class="co__next" block @click="step = 3">Ödeme ekranına devam edin</BaseButton>
          </div>
          <div v-else-if="step > 2" class="co__recap"><p>{{ delivery === 'standard' ? 'Standart teslimat (1–3 iş günü)' : 'Hızlı teslimat (ertesi iş günü)' }}</p></div>
        </section>

        <!-- 3. Ödeme -->
        <section class="co__card" aria-labelledby="co-s3">
          <StepHeader id="co-s3" :step="3" title="Ödeme" :state="step === 3 ? 'active' : 'upcoming'" />
          <div v-if="step === 3" class="co__body">
            <p class="co__notice" role="note">
              <BaseIcon name="info" :size="20" /> Ödeme alınmaz; kart numarası, son kullanma tarihi veya CVV istenmez ve saklanmaz.
            </p>
            <fieldset class="co__options">
              <legend class="co__h3">Ödeme yöntemi</legend>
              <label v-for="(label, key) in paymentLabels" :key="key" class="co__option" :class="{ 'is-selected': payment === key }">
                <BaseRadio v-model="payment" name="payment" :value="key">{{ label }}</BaseRadio>
              </label>
            </fieldset>
            <h3 class="co__h3">Sipariş özeti</h3>
            <ul class="co__lines">
              <li v-for="i in items" :key="i.productId"><span>{{ i.quantity }} × {{ i.name }}</span></li>
            </ul>
            <BaseCheckbox v-model="acceptTerms">
              <NuxtLink to="/returns" target="_blank">Ön bilgilendirme formu</NuxtLink> ve <NuxtLink to="/returns" target="_blank">mesafeli satış sözleşmesini</NuxtLink> okudum, onaylıyorum.
            </BaseCheckbox>
            <p v-if="termsError" class="co__err" role="alert">{{ termsError }}</p>
            <BaseButton block :loading="placing" icon-right="lock" @click="placeOrder">{{ placing ? 'Ödeme işleniyor…' : 'Siparişi onayla' }}</BaseButton>
          </div>
        </section>
      </div>

      <aside class="co__side">
        <CheckoutSummary :items="items" :totals="totals" :coupon-codes="couponCodes" compact />
      </aside>
    </div>
    <ClientOnly>
      <AddressModal :open="addressModal.open" :address="addressModal.address" @close="addressModal.open = false" @saved="selectedAddressId = $event.id" />
    </ClientOnly>
  </div>
</template>

<style scoped>
.co { padding-block: 32px 80px; }
.co__title { margin-bottom: 32px; font-size: 1.75rem; font-weight: var(--fw-light); }
.co__grid { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 28px; align-items: start; }
.co__steps { display: grid; gap: 16px; }
.co__card { border: 1px solid var(--c-border); background: var(--c-white); }
.co__body { display: grid; gap: 22px; padding: 28px 32px 32px; border-top: 1px solid var(--c-border); }
.co__h3 { font-size: 1.375rem; font-weight: var(--fw-light); color: var(--c-text-strong); }
.co__req, .co__hint { margin-top: -12px; font-size: var(--fs-small); color: var(--c-text-muted); }
.co__two { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 32px; }
.co__addresses { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; list-style: none; }
.co__next { margin-top: 8px; }
.co__recap { display: grid; gap: 4px; padding: 0 32px 24px 88px; font-size: var(--fs-small); color: var(--c-text-muted); }
.co__options { display: grid; gap: 12px; padding: 0; border: 0; }
.co__options legend { margin-bottom: 12px; }
.co__option { display: block; padding: 16px; border: 1px solid var(--c-border-strong); cursor: pointer; }
.co__option.is-selected { border-color: var(--c-text-strong); box-shadow: inset 0 0 0 1px var(--c-text-strong); }
.co__option small { color: var(--c-text-muted); }
.co__notice { display: flex; gap: 10px; padding: 14px 16px; background: var(--c-blue-soft); color: var(--c-blue); font-size: var(--fs-small); line-height: 1.5; }
.co__lines { display: grid; gap: 6px; margin-left: 18px; font-size: var(--fs-small); }
.co__err { color: var(--c-danger); font-size: var(--fs-small); }
.co__side { position: sticky; top: 24px; }
@media (max-width: 1023px) {
  .co__grid { grid-template-columns: 1fr; }
  .co__side { position: static; order: -1; }
}
@media (max-width: 767px) {
  .co__body { padding: 20px 16px 24px; }
  .co__two, .co__addresses { grid-template-columns: 1fr; }
  .co__recap { padding: 0 16px 20px; }
}
</style>
