<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { CategoryDetail, Product } from '~/types'

const route = useRoute()
const parentSlug = computed(() => String(route.params.slug))
const subSlug = computed(() => String(route.params.sub))
const api = useApi()

const { data, status, error, refresh } = await useAsyncData(
  () => `category:${subSlug.value}`,
  async () => {
    const detail = await api.get<CategoryDetail>(`/categories/${subSlug.value}`)
    const featured = await api.get<Product[]>('/products', { subcategory: subSlug.value, sort: 'price-desc', pageSize: subSlug.value === 'islak-kuru-supurge' ? 3 : 2, inStock: true })
    return { detail, featured }
  },
  { watch: [subSlug] },
)

if (error.value?.statusCode === 404 || (data.value && data.value.detail.parent?.slug !== parentSlug.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Kategori bulunamadı', fatal: true })
}

const category = computed(() => data.value?.detail.category)
const isWetDry = computed(() => subSlug.value === 'islak-kuru-supurge')
const crumbs = computed(() => [
  { label: 'Ürünler', to: '/products' },
  ...(data.value?.detail.parent ? [{ label: data.value.detail.parent.name, to: `/category/${data.value.detail.parent.slug}` }] : []),
  { label: category.value?.name ?? '' },
])

useSeoMeta({ title: () => category.value?.name ?? 'Kategori', description: () => category.value?.description ?? '' })
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: crumbs.value.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label })),
        }),
      ),
    },
  ],
})
</script>

<template>
  <div>
    <StateView v-if="status === 'pending' && !data" state="loading" />
    <StateView v-else-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <AccessoryShop v-else-if="subSlug === 'supurge-aksesuarlari'" />
    <template v-else-if="data && category && subSlug === 'el-supurgesi' && data.featured[0]">
      <HandheldLanding :product="data.featured[0]" />
      <CategoryFaq :slug="subSlug" />
    </template>
    <template v-else-if="data && category">
      <section class="cat-hero">
        <img :src="(category.heroImage ?? category.image).src" :alt="(category.heroImage ?? category.image).alt" class="cat-hero__img">
        <div class="container cat-hero__inner">
          <h1 class="cat-hero__title">{{ category.name }}</h1>
          <BaseButton to="/faq" class="cat-hero__cta">Size en uygun modeli bulun</BaseButton>
        </div>
      </section>

      <WetDryTiles v-if="isWetDry" />

      <section v-if="data.featured.length && subSlug !== 'kablolu-supurge'" class="cat-featured" aria-labelledby="cat-featured-t">
        <div class="container">
          <h2 v-if="isWetDry" id="cat-featured-t" class="cat-featured__title">Islak ve kuru temizleme özellikli kablosuz süpürgeler</h2>
          <h2 v-else id="cat-featured-t" class="cat-featured__title">Öne Çıkanlar<br><strong>Yıl Sonu Fırsatları</strong></h2>
          <ul class="cat-featured__list">
            <li v-for="(p, i) in data.featured" :key="p.id"><ProductCardFeatured :product="p" :more-link="isWetDry && i === 0" /></li>
          </ul>
        </div>
      </section>

      <ProductListing :list-key="`sub-${subSlug}`" :base="{ subcategory: subSlug }" :filter-groups="category.filterGroups" />
      <CategoryFaq :slug="subSlug" />
    </template>
  </div>
</template>

<style scoped>
.cat-hero { position: relative; min-height: 386px; overflow: hidden; background: var(--c-black); color: var(--c-white); }
.cat-hero__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.9; }
.cat-hero__inner { position: relative; display: grid; align-content: start; gap: 34px; padding-block: 56px; }
.cat-hero__title { font-size: var(--fs-h1); line-height: 1.25; font-weight: var(--fw-light); color: var(--c-white); }
.cat-hero__desc { max-width: 460px; font-size: 1.125rem; line-height: 1.5; }
.cat-hero__cta { justify-self: start; }
.cat-featured { padding-block: 58px 48px; background: var(--c-bg-page); }
.cat-featured__title { margin-bottom: 30px; font-size: 1.5625rem; font-weight: var(--fw-light); line-height: 1.3; }
.cat-featured__title strong { font-weight: var(--fw-semibold); }
.cat-featured__list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 30px; max-width: 1240px; list-style: none; }
@media (max-width: 1023px) {
  .cat-featured__list { grid-template-columns: 1fr; gap: 40px; }
}
@media (max-width: 767px) {
  .cat-hero { min-height: 320px; }
  .cat-hero__cta { justify-self: stretch; }
}
</style>
