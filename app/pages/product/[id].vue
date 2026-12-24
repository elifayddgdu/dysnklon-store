<script setup lang="ts">
import { useCatalogStore } from '~/stores/catalog'
import { useApi, errorMessage } from '~/composables/useApi'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Campaign, CategoryDetail, Product, Review } from '~/types'
import { formatPrice } from '~/utils/format'

const route = useRoute()
const id = computed(() => String(route.params.id))
const api = useApi()
const catalog = useCatalogStore()

const { data, status, error, refresh } = await useAsyncData(
  () => `product:${id.value}`,
  async () => {
    const product = await api.get<Product>(`/products/${id.value}`)
    const [category, reviews, campaigns] = await Promise.all([
      api.get<CategoryDetail>(`/categories/${product.subcategorySlug ?? product.categorySlug}`),
      api.get<Review[]>(`/products/${product.id}/reviews`),
      api.get<Campaign[]>('/campaigns'),
    ])
    const bundle = campaigns.flatMap((c) => c.bundles).find((b) => b.productIds.includes(product.id)) ?? null
    const bundleProducts = bundle ? await api.get<Product[]>('/products', { ids: bundle.productIds }) : []
    return { product, category, reviews, bundle, bundleProducts }
  },
  { watch: [id] },
)

if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, statusMessage: 'Ürün bulunamadı', fatal: true })
}

const { data: recommended, status: recStatus, error: recError, refresh: recRefresh } = useLazyAsyncData(
  () => `recommended:${id.value}`,
  () => api.get<Product[]>('/products/recommended', { productId: id.value, limit: 4 }),
  { watch: [id] },
)

const product = computed(() => data.value?.product)
const crumbs = computed(() => {
  const d = data.value
  if (!d) return []
  const parent = d.category.parent ?? d.category.category
  return [
    { label: 'Ürünler', to: '/products' },
    { label: parent.name, to: `/category/${parent.slug}` },
    ...(d.category.parent ? [{ label: d.category.category.name, to: `/category/${parent.slug}/${d.category.category.slug}` }] : []),
    { label: d.product.name },
  ]
})

// Yapışkan "Sepete Ekle": ana satın alma kutusu görünümden çıkınca belirir (referans davranışı)
const buyBoxEl = ref<HTMLElement | null>(null)
const showSticky = ref(false)
let observer: IntersectionObserver | null = null
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => (showSticky.value = !!entry && !entry.isIntersecting && entry.boundingClientRect.top < 0))
  if (buyBoxEl.value) observer.observe(buyBoxEl.value)
  if (product.value) catalog.trackView(product.value.id)
})
watch(product, (p) => p && catalog.trackView(p.id))
onBeforeUnmount(() => observer?.disconnect())

useSeoMeta({
  title: () => product.value?.name ?? 'Ürün',
  description: () => product.value?.shortDescription ?? '',
  ogTitle: () => product.value?.name ?? '',
  ogImage: () => product.value?.images[0]?.src ?? '',
  ogType: 'website',
})
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        product.value
          ? JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: product.value.name,
              sku: product.value.code,
              description: product.value.description,
              brand: { '@type': 'Brand', name: 'DYSNKLON' },
              aggregateRating: product.value.reviewCount ? { '@type': 'AggregateRating', ratingValue: product.value.rating, reviewCount: product.value.reviewCount } : undefined,
              offers: {
                '@type': 'Offer',
                priceCurrency: 'TRY',
                price: product.value.salePrice ?? product.value.price,
                availability: product.value.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
              },
            })
          : '{}',
      ),
    },
  ],
})
</script>

<template>
  <div class="pdp">
    <StateView v-if="status === 'pending' && !data" state="loading" />
    <StateView v-else-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <template v-else-if="data && product">
      <Breadcrumb :items="crumbs" />
      <div class="container pdp__top">
        <ProductGallery :images="product.images" :name="product.name" />
        <div ref="buyBoxEl"><ProductBuyBox :product="product" /></div>
      </div>

      <div v-if="data.bundle && data.bundleProducts.length === data.bundle.productIds.length" class="pdp__bundle">
        <div class="container"><BundleOffer :bundle="data.bundle" :products="data.bundleProducts" /></div>
      </div>

      <UspStrip />

      <section class="pdp__section container" aria-labelledby="pdp-specs">
        <AccordionItem title="Özellikler" :default-open="true" size="lg" :heading-level="2">
          <p class="pdp__desc">{{ product.description }}</p>
          <table class="pdp__specs">
            <caption id="pdp-specs" class="visually-hidden">Teknik özellikler</caption>
            <tbody>
              <tr v-for="s in product.specs" :key="s.label"><th scope="row">{{ s.label }}</th><td>{{ s.value }}</td></tr>
              <tr><th scope="row">Ürün kodu</th><td>{{ product.code }}</td></tr>
              <tr><th scope="row">Liste fiyatı</th><td>{{ formatPrice(product.price) }}</td></tr>
            </tbody>
          </table>
        </AccordionItem>
        <AccordionItem v-if="product.boxContents?.length" title="Kutu içeriği" size="lg" :heading-level="2">
          <div class="pdp__box">
            <BaseImage :src="product.images[0]?.src ?? ''" :alt="product.images[0]?.alt ?? ''" ratio="1 / 1" fit="contain" background="soft" />
            <ul>
              <li v-for="b in product.boxContents" :key="b">{{ b }}</li>
            </ul>
          </div>
        </AccordionItem>
      </section>

      <PromoBand :title="`${product.model}: ${product.highlights[0]?.replace(/\*\*/g, '') ?? ''}`" eyebrow="Yakından tanıyın" :image="product.images[1] ?? product.images[0]!">
        <p class="pdp__promo-text">{{ product.shortDescription }}</p>
      </PromoBand>

      <ReviewsSection :product="product" :seed-reviews="data.reviews" />

      <ProductRail title="Bunlar da ilginizi çekebilir" :products="recommended ?? []" :loading="recStatus === 'pending'" :error="recError ? errorMessage(recError) : null" @retry="recRefresh()" />

      <ClientOnly><StickyAddToCart :product="product" :visible="showSticky" /></ClientOnly>
    </template>
  </div>
</template>

<style scoped>
.pdp__top { display: grid; grid-template-columns: minmax(0, 764fr) minmax(320px, 395fr); gap: 56px 110px; padding-block: 24px 64px; }
.pdp__bundle { background: var(--c-bg-soft); }
.pdp__section { padding-block: 32px 56px; }
.pdp__desc { max-width: 760px; margin-bottom: 24px; line-height: 1.7; }
.pdp__specs { width: 100%; max-width: 760px; border-collapse: collapse; }
.pdp__specs th, .pdp__specs td { padding: 14px 0; border-bottom: 1px solid var(--c-border); text-align: left; font-size: var(--fs-body); }
.pdp__specs th { width: 40%; font-weight: var(--fw-medium); color: var(--c-text-strong); }
.pdp__box { display: grid; grid-template-columns: 220px 1fr; gap: 32px; align-items: start; }
.pdp__box ul { display: grid; gap: 12px; margin-left: 18px; }
.pdp__promo-text { line-height: 1.6; color: var(--c-text-on-dark-muted); }
@media (max-width: 1279px) {
  .pdp__top { column-gap: 48px; }
}
@media (max-width: 1023px) {
  .pdp__top { grid-template-columns: 1fr; gap: 32px; }
}
@media (max-width: 599px) {
  .pdp__box { grid-template-columns: 1fr; }
}
</style>
