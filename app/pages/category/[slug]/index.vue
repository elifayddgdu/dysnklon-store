<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { Banner, CategoryDetail, ImageAsset, Product } from '~/types'
import type { CarouselTile } from '~/types/ui'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const api = useApi()

const { data, status, error, refresh } = await useAsyncData(
  () => `category-hub:${slug.value}`,
  async () => {
    const detail = await api.get<CategoryDetail>(`/categories/${slug.value}`)
    // Alt kategori adresi üst kategori olmadan istenirse doğru adrese yönlendir
    if (detail.parent) return { detail, featured: [] as Product[] }
    const featured = await api.get<Product[]>('/products', { category: slug.value, featured: true, pageSize: 4 })
    return { detail, featured }
  },
  { watch: [slug] },
)

if (error.value?.statusCode === 404) {
  throw createError({ statusCode: 404, statusMessage: 'Kategori bulunamadı', fatal: true })
}
if (data.value?.detail.parent) {
  await navigateTo(`/category/${data.value.detail.parent.slug}/${slug.value}`, { redirectCode: 301 })
}

const category = computed(() => data.value?.detail.category)
const hero = computed<Banner | null>(() =>
  category.value
    ? {
        id: `hero-${category.value.slug}`,
        placement: 'category-hero',
        title: 'Hep istenilen o teknoloji.',
        titleEmphasis: 'Yıl sonu fırsatları',
        bullets: ['Vade farksız 9 taksit fırsatı', 'Alışveriş kredisi ile 36 aya varan vade seçeneği'],
        ctaLabel: 'Satın al',
        ctaHref: '/campaigns',
        image: category.value.heroImage ?? category.value.image,
        theme: 'dark',
        order: 1,
      }
    : null,
)

/** Referanstaki kategori karuseli: fırsatlar + alt kategoriler + "Tüm ürünleri incele" */
const tiles = computed<CarouselTile[]>(() => {
  const c = category.value
  if (!c || !hero.value) return []
  return [
    { label: 'Yıl sonu fırsatları', to: '/campaigns', image: hero.value.image },
    ...(data.value?.detail.children ?? []).map((ch) => ({ label: ch.name, to: `/category/${c.slug}/${ch.slug}`, image: ch.image })),
    { label: 'Tüm ürünleri incele', to: `/products?category=${c.slug}`, image: c.image },
  ]
})

/** Referanstaki iki tam genişlikli ürün bandı; içerik DYSNKLON ürünlerinden üretilir. */
const spotlights = computed(() =>
  (data.value?.featured ?? []).slice(0, 2).map((p) => {
    const sentence = p.description.split('. ')[0] ?? p.description
    const lead = sentence.replace(`${p.model}, `, '')
    return {
      id: p.id,
      logo: p.model.toLowerCase(),
      title: `${lead.charAt(0).toLocaleUpperCase('tr-TR')}${lead.slice(1).replace(/\.$/, '')}.`,
      href: `/product/${p.id}`,
      image: p.images[1] ?? p.images[0] ?? (category.value?.image as ImageAsset),
    }
  }),
)

useSeoMeta({
  title: () => category.value?.name ?? 'Kategori',
  description: () => category.value?.description ?? '',
})
</script>

<template>
  <div class="hub">
    <StateView v-if="status === 'pending' && !data" state="loading" />
    <StateView v-else-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <AccessoryShop v-else-if="slug === 'aksesuar'" />
    <template v-else-if="data && category && hero">
      <HeroBanner :banner="hero" size="category" :heading-level="2" />
      <h1 class="visually-hidden">{{ category.name }}</h1>
      <CategoryCarousel :tiles="tiles" :label="`${category.name} kategorileri`" tone="dark" />
      <div class="hub__bands">
        <PromoBand
          v-for="s in spotlights"
          :key="s.id"
          :logo="s.logo"
          :title="s.title"
          :image="s.image"
          cta-label="Satın al"
          :cta-href="s.href"
        />
      </div>
      <CategoryFaq :slug="slug" />
      <UspStrip />
      <ContactBand />
    </template>
  </div>
</template>

<style scoped>
.hub__bands { margin-top: 56px; }
</style>
