<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { Banner, Campaign, CampaignDetail, Product } from '~/types'

const api = useApi()
const { data, status, error, refresh } = await useAsyncData('campaigns', async () => {
  const [campaigns, banners, featured] = await Promise.all([
    api.get<Campaign[]>('/campaigns'),
    api.get<Banner[]>('/banners', { placement: 'home-hero' }),
    api.get<Product[]>('/products', { sort: 'popular', pageSize: 6, inStock: true, tags: [] }),
  ])
  const bundles = await api.get<CampaignDetail>('/campaigns/birlikte-al')
  return { campaigns, hero: banners[0] ?? null, featured: featured.filter((p) => p.salePrice !== null), bundles }
})

const icons: Record<string, 'basket' | 'star' | 'truck' | 'shield' | 'card' | 'gift'> = { stick: 'basket', dryer: 'star', purifier: 'shield', bundle: 'gift', tool: 'card' }
const deals = computed(() => data.value?.featured.slice(0, 4) ?? [])

useSeoMeta({ title: 'Yıl Sonu Fırsatları', description: 'DYSNKLON yıl sonu kampanyaları: kupon fırsatları, hediyeli ürünler ve birlikte al paketleri.' })
</script>

<template>
  <div class="cmp">
    <StateView v-if="status === 'pending' && !data" state="loading" />
    <StateView v-else-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <template v-else-if="data">
      <CampaignSubnav :campaigns="data.campaigns" current="Yıl sonu fırsatları" />
      <HeroBanner v-if="data.hero" :banner="{ ...data.hero, ctaLabel: 'Fırsatları gör', ctaHref: '#tum-firsatlar' }" />

      <nav id="tum-firsatlar" class="cmp__icons container" aria-label="Kategorileri göz at">
        <ul>
          <li><a href="#birlikte-al" class="cmp__icon"><BaseIcon name="gift" :size="44" :stroke-width="1.1" /><span>Birlikte al</span></a></li>
          <li><a href="#one-cikan" class="cmp__icon"><BaseIcon name="star" :size="44" /><span>Öne çıkan fırsatlar</span></a></li>
          <li v-for="c in data.campaigns.filter((x) => x.slug !== 'birlikte-al')" :key="c.slug">
            <NuxtLink :to="`/campaign/${c.slug}`" class="cmp__icon"><BaseIcon :name="icons[c.icon] ?? 'card'" :size="44" :stroke-width="1.1" /><span>{{ c.title.replace(' fırsatları', '') }}</span></NuxtLink>
          </li>
        </ul>
      </nav>

      <div id="birlikte-al" class="cmp__soft">
        <div class="container">
          <BundleOffer
            v-for="b in data.bundles.campaign.bundles.slice(0, 2)"
            :key="b.id"
            :bundle="b"
            :products="b.productIds.map((id) => data!.bundles.bundleProducts[id]!).filter(Boolean)"
          />
          <BaseButton variant="outline" to="/campaign/birlikte-al" class="cmp__more">Tüm birlikte al fırsatlarını keşfet</BaseButton>
        </div>
      </div>

      <section id="one-cikan" class="cmp__section container" aria-labelledby="cmp-featured">
        <h2 id="cmp-featured" class="cmp__title">Öne çıkan fırsatlar</h2>
        <StateView v-if="!deals.length" state="empty" title="Şu anda öne çıkan fırsat yok" />
        <ul v-else class="cmp__featured">
          <li v-for="p in deals" :key="p.id"><ProductCardFeatured :product="p" /></li>
        </ul>
      </section>

      <section class="cmp__section container" aria-labelledby="cmp-all">
        <h2 id="cmp-all" class="cmp__title">Tüm kampanyalar</h2>
        <ul class="cmp__cards">
          <li v-for="c in data.campaigns" :key="c.slug">
            <NuxtLink :to="`/campaign/${c.slug}`" class="cmp__card">
              <BaseImage :src="c.heroImage.src" :alt="c.heroImage.alt" ratio="16 / 9" background="dark" />
              <h3>{{ c.title }}</h3>
              <p>{{ c.subtitle }}</p>
            </NuxtLink>
          </li>
        </ul>
      </section>
      <UspStrip />
    </template>
  </div>
</template>

<style scoped>
.cmp__icons ul { display: flex; flex-wrap: wrap; gap: 8px 40px; padding-block: 40px; list-style: none; }
.cmp__icon { display: grid; justify-items: center; gap: 12px; min-width: 96px; color: var(--c-text-strong); text-decoration: none; font-size: var(--fs-body); }
.cmp__icon:hover span { text-decoration: underline; }
.cmp__soft { background: var(--c-bg-soft); padding-block: 16px 48px; }
.cmp__more { margin-top: 8px; }
.cmp__section { padding-block: 56px; }
.cmp__title { margin-bottom: 36px; font-size: var(--fs-h2); }
.cmp__featured { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px 28px; padding-top: 14px; list-style: none; }
.cmp__cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px; list-style: none; }
.cmp__card { display: grid; gap: 12px; color: var(--c-text-strong); text-decoration: none; }
.cmp__card h3 { font-size: 1.25rem; font-weight: var(--fw-regular); }
.cmp__card:hover h3 { text-decoration: underline; }
.cmp__card p { color: var(--c-text-muted); }
@media (max-width: 1023px) {
  .cmp__featured { grid-template-columns: 1fr; }
  .cmp__cards { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 599px) {
  .cmp__cards { grid-template-columns: 1fr; }
  .cmp__icons ul { gap: 20px; justify-content: space-between; }
}
</style>
