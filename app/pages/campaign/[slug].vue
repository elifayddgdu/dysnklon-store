<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { Campaign, CampaignDetail } from '~/types'
import { formatDate } from '~/utils/format'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const api = useApi()

const { data, status, error, refresh } = await useAsyncData(
  () => `campaign:${slug.value}`,
  async () => {
    const [detail, all] = await Promise.all([api.get<CampaignDetail>(`/campaigns/${slug.value}`), api.get<Campaign[]>('/campaigns')])
    return { ...detail, all }
  },
  { watch: [slug] },
)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Kampanya bulunamadı', fatal: true })

const c = computed(() => data.value?.campaign)
useSeoMeta({ title: () => c.value?.title ?? 'Kampanya', description: () => c.value?.description ?? '' })
</script>

<template>
  <div>
    <StateView v-if="status === 'pending' && !data" state="loading" />
    <StateView v-else-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <template v-else-if="data && c">
      <CampaignSubnav :campaigns="data.all" :current="c.title" />
      <HeroBanner :banner="{ id: c.id, placement: 'category-hero', title: c.subtitle, titleEmphasis: c.title, body: c.description, ctaLabel: 'Ürünleri gör', ctaHref: '#kampanya-urunleri', image: c.heroImage, theme: 'dark', order: 1 }" size="category" />
      <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Kampanyalar', to: '/campaigns' }, { label: c.title }]" />
      <p class="camp__dates container">Kampanya {{ formatDate(c.startsAt) }} – {{ formatDate(c.endsAt) }} tarihleri arasında geçerlidir ve stoklarla sınırlıdır.</p>

      <div v-if="c.bundles.length" class="camp__bundles">
        <div class="container">
          <BundleOffer v-for="b in c.bundles" :key="b.id" :bundle="b" :products="b.productIds.map((id) => data!.bundleProducts[id]!).filter(Boolean)" />
        </div>
      </div>

      <section id="kampanya-urunleri" class="camp__products container" aria-labelledby="camp-p">
        <h2 id="camp-p" class="camp__title">Kampanyalı ürünler ({{ data.products.length }})</h2>
        <StateView v-if="!data.products.length" state="empty" title="Bu kampanyada şu anda ürün yok" />
        <ProductCardGrid v-else :products="data.products" :columns="4" />
      </section>
      <UspStrip />
    </template>
  </div>
</template>

<style scoped>
.camp__dates { padding-block: 20px; font-size: var(--fs-small); color: var(--c-olive); }
.camp__bundles { background: var(--c-bg-soft); }
.camp__products { padding-block: 56px; }
.camp__title { margin-bottom: 24px; font-size: var(--fs-h2); }
</style>
