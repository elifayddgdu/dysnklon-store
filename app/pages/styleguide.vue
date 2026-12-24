<script setup lang="ts">
import { ref } from 'vue'
import type { Address, CartItem, FilterGroup, Review } from '~/types'
import type { UspDef } from '~/types/ui'

// Bileşen kataloğu: Atomic Design bileşenlerinin canlı örnekleri (ders sunumu ve görsel test için).
useSeoMeta({ title: 'Bileşen kataloğu', robots: 'noindex, nofollow' })

const text = ref('')
const phone = ref('')
const checked = ref(true)
const radio = ref('kapida')
const sw = ref(false)
const city = ref('')
const qty = ref(1)
const page = ref(3)
const filters = ref<string[]>(['hepa'])
const lastUsp = ref<UspDef | null>(null)

const img = { src: '/images/placeholder-stick.svg', alt: 'Kablosuz süpürge çizimi' }
const cartItem = ref<CartItem>({
  productId: 'vx-001',
  code: 'VX-492969',
  name: 'DYSNKLON Cyclon X9 kablosuz süpürge (Mat siyah/Bakır)',
  slug: 'cyclon-x9',
  image: img,
  unitPrice: 49999,
  listPrice: 55999,
  regularUnitPrice: 49999,
  quantity: 1,
  maxQuantity: 5,
})
const group: FilterGroup = {
  key: 'technology',
  label: 'Teknoloji',
  options: [
    { value: 'hepa', label: 'HEPA filtrasyonu', count: 6 },
    { value: 'lcd', label: 'LCD ekran', count: 4 },
    { value: 'laser', label: 'Işıklı temizleme başlığı', count: 3 },
  ],
}
const address: Address = {
  id: 'a1',
  userId: 'u1',
  title: 'Ev',
  firstName: 'Ayşe',
  lastName: 'Yılmaz',
  phone: '+90 5xx xxx xx xx',
  city: 'İstanbul',
  district: 'Kadıköy',
  neighbourhood: 'Moda Mah.',
  street: 'Örnek Sk. No: 1 D: 2',
  postalCode: '34710',
  isDefault: true,
}
const review: Review = {
  id: 'r1',
  productId: 'vx-001',
  userId: 'u2',
  userName: 'Deniz',
  title: 'Beklentimin üstünde',
  body: 'Hafif ve güçlü. Evcil hayvan tüylerini sorunsuz topluyor.',
  rating: 5,
  city: 'İzmir',
  verifiedPurchase: true,
  createdAt: '2026-11-02T10:00:00Z',
}
</script>

<template>
  <div class="sg">
    <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Bileşen kataloğu' }]" />
    <div class="container">
      <h1 class="sg__title">Bileşen kataloğu</h1>

      <h2 class="sg__h2">Atomlar</h2>
      <div class="sg__grid">
        <section class="sg__card">
          <h3>BaseButton</h3>
          <div class="sg__row">
            <BaseButton>Satın al</BaseButton>
            <BaseButton variant="secondary">Ürünü İncele</BaseButton>
            <BaseButton variant="dark">Ürün Seçin</BaseButton>
            <BaseButton variant="outline" size="sm">Çerçeveli</BaseButton>
            <BaseButton loading>Yükleniyor</BaseButton>
            <BaseButton disabled>Pasif</BaseButton>
            <BaseButton variant="link">Alışverişe devam edin.</BaseButton>
            <BaseButton icon-right="arrow-right">Alışverişi tamamla</BaseButton>
          </div>
        </section>
        <section class="sg__card">
          <h3>BaseBadge · BaseTag</h3>
          <div class="sg__row">
            <BaseBadge tone="coupon">Kupon fırsatı</BaseBadge>
            <BaseBadge tone="exclusive">Sadece DYSNKLON'da</BaseBadge>
            <BaseBadge tone="new" variant="outline">Yeni</BaseBadge>
            <BaseBadge tone="new" variant="text">Yeni</BaseBadge>
            <BaseTag>Ücretsiz</BaseTag>
            <BaseTag tone="olive"><BaseIcon name="clock" :size="18" />Kampanya 31 Aralık'a kadar</BaseTag>
          </div>
        </section>
        <section class="sg__card">
          <h3>BasePrice · BaseRating</h3>
          <div class="sg__stack">
            <BasePrice :amount="55999" size="lg" tone="blue" />
            <BasePrice :amount="47999" :old-amount="55999" />
            <BaseRating :value="3.8" :count="1223" />
            <BaseRating :value="4.4" :count="1306" :size="16" />
          </div>
        </section>
        <section class="sg__card">
          <h3>BaseInput · BaseSelect · BaseLabel</h3>
          <div class="sg__stack">
            <BaseLabel for="sg-mail" required>Email adresi</BaseLabel>
            <BaseInput id="sg-mail" v-model="text" type="email" />
            <BaseInput v-model="phone" type="tel" prefix="+90 5" aria-label="Cep telefonu" />
            <BaseSelect
              v-model="city"
              aria-label="İl"
              :options="[{ value: '34', label: 'İSTANBUL' }, { value: '06', label: 'ANKARA' }]"
            />
          </div>
        </section>
        <section class="sg__card">
          <h3>BaseCheckbox · BaseRadio · BaseSwitch</h3>
          <div class="sg__stack">
            <BaseCheckbox v-model="checked" label="Ürününüzü otomatik olarak kaydettirin" />
            <BaseCheckbox v-model="checked" size="sm" label="HEPA filtrasyonu" />
            <BaseRadio v-model="radio" name="pay" value="kapida" label="Kapıda ödeme" />
            <BaseRadio v-model="radio" name="pay" value="havale" label="Havale" />
            <BaseSwitch v-model="sw" label="Stokta olmayan ürünleri gizle" />
          </div>
        </section>
        <section class="sg__card">
          <h3>Diğer atomlar</h3>
          <div class="sg__row">
            <BaseIcon name="search" /><BaseIcon name="basket" /><BaseIcon name="user" /><BaseIcon name="heart" />
            <BaseIcon name="truck" /><BaseIcon name="shield" /><BaseIcon name="clock" /><BaseIcon name="lock" />
            <BaseSpinner /><BaseAvatar name="Ayşe Yılmaz" />
            <BaseTooltip text="Telefon numaranızı 5 ile başlayarak girin."><BaseIcon name="info" label="Bilgi" /></BaseTooltip>
          </div>
          <BaseDivider />
          <div class="sg__stack">
            <BaseSkeleton height="18px" width="60%" variant="text" />
            <BaseSkeleton height="18px" width="40%" variant="text" />
          </div>
          <BaseDivider />
          <div class="sg__logo"><BaseLogo tone="dark" /></div>
          <BaseImage :src="img.src" :alt="img.alt" ratio="1 / 1" class="sg__img" />
        </section>
      </div>

      <h2 class="sg__h2">Moleküller</h2>
      <div class="sg__grid">
        <section class="sg__card sg__card--dark">
          <h3>SearchBar</h3>
          <SearchBar />
        </section>
        <section class="sg__card">
          <h3>ProductPrice · CouponBox</h3>
          <ProductPrice :price="47999" :sale-price="31999" coupon-code="VX-YILSONU" show-installment />
          <CouponBox :basket-price="49999" coupon-code="VXCYCLON" gift-note="3.999 ₺ değerinde stant hediyesiyle." :gifts="[img, img]" />
        </section>
        <section class="sg__card">
          <h3>QuantitySelector · Pagination</h3>
          <QuantitySelector v-model="qty" :max="5" product-name="Cyclon X9" />
          <Pagination v-model:page="page" :total-pages="9" />
        </section>
        <section class="sg__card">
          <h3>FormField</h3>
          <FormField label="Adı" required error="Bu alan zorunludur.">
            <template #default="{ id, describedBy, invalid }">
              <BaseInput :id="id" :invalid="invalid" :aria-describedby="describedBy" />
            </template>
          </FormField>
        </section>
        <section class="sg__card">
          <h3>FilterOption · AccordionItem</h3>
          <FilterOption v-model="filters" :group="group" />
          <AccordionItem title="Kutu içeriği">Ana gövde, 2 başlık, şarj cihazı.</AccordionItem>
        </section>
        <section class="sg__card">
          <h3>CartItem</h3>
          <CartItem
            :item="cartItem"
            product-code="VX-492969"
            @update:quantity="cartItem.quantity = $event"
          />
        </section>
        <section class="sg__card">
          <h3>AddressCard</h3>
          <AddressCard :address="address" selectable selected />
        </section>
        <section class="sg__card">
          <h3>ReviewCard</h3>
          <ReviewCard :review="review" />
        </section>
        <section class="sg__card">
          <h3>CategoryTile · ProductRating · StepHeader</h3>
          <div class="sg__tiles">
            <CategoryTile label="Kablosuz süpürge" to="/category/supurge/kablosuz-supurge" :image="img" />
            <CategoryTile label="Saç bakımı" to="/category/sac-bakimi" :image="img" variant="portrait" />
          </div>
          <ProductRating :rating="4.2" :count="2342" />
          <StepHeader :step="1" title="Teslimat Bilgileri" state="active" />
          <StepHeader :step="2" title="Ödeme" />
        </section>
        <section class="sg__card">
          <h3>NewsletterForm</h3>
          <NewsletterForm />
        </section>
      </div>

      <h2 class="sg__h2">Organizmalar</h2>
      <p v-if="lastUsp" class="sg__note" role="status">Seçilen avantaj: {{ lastUsp.title }} — {{ lastUsp.detail }}</p>
    </div>
    <UspStrip @open="lastUsp = $event" />
    <ContactBand />
  </div>
</template>

<style scoped>
.sg { background: var(--c-bg-soft); padding-bottom: 0; }
.sg__title { margin: 40px 0 8px; font-size: var(--fs-h1); }
.sg__h2 { margin: 48px 0 20px; font-size: var(--fs-h2); }
.sg__grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 20px; }
.sg__card { display: grid; gap: 16px; align-content: start; padding: 24px; background: var(--c-white); border: 1px solid var(--c-border); }
.sg__card--dark { background: var(--c-black); color: var(--c-white); }
.sg__card--dark h3 { color: var(--c-white); }
.sg__card h3 { font-size: var(--fs-small); font-weight: var(--fw-medium); color: var(--c-text-muted); text-transform: uppercase; letter-spacing: 0.06em; }
.sg__row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.sg__stack { display: grid; gap: 12px; }
.sg__tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.sg__img { max-width: 160px; }
.sg__note { margin: 0 0 16px; }
@media (max-width: 479px) {
  .sg__grid { grid-template-columns: 1fr; }
}
</style>
