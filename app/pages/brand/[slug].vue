<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { Brand } from '~/types'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const api = useApi()
const { data: brand, status, error, refresh } = await useAsyncData(() => `brand:${slug.value}`, () => api.get<Brand>(`/brands/${slug.value}`), { watch: [slug] })
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Marka bulunamadı', fatal: true })

useSeoMeta({ title: () => brand.value?.name ?? 'Marka', description: () => brand.value?.description ?? '' })
</script>

<template>
  <div>
    <StateView v-if="status === 'pending' && !brand" state="loading" />
    <StateView v-else-if="error && !brand" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <template v-else-if="brand">
      <HeroBanner
        :banner="{ id: brand.id, placement: 'category-hero', title: brand.tagline, titleEmphasis: brand.name, body: brand.description, ctaLabel: 'Ürünleri incele', ctaHref: '#listing-top', image: brand.heroImage, theme: 'dark', order: 1 }"
        size="category"
      />
      <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: brand.kind === 'collection' ? 'Koleksiyonlar' : 'Seriler', to: '/products' }, { label: brand.name }]" />
      <ProductListing :list-key="`brand-${slug}`" :base="{ brand: slug }" />
    </template>
  </div>
</template>
