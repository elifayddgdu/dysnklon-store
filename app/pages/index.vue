<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed } from 'vue'
import type { Banner, CategoryWithChildren, Product } from '~/types'
import type { CarouselTile } from '~/types/ui'

const api = useApi()

/** "Öne çıkan fırsatlar" vitrini: katalog ürünü + aksesuarlı özgün görsel */
const DEALS = [
  { id: 'vx-032', image: 'sphere' },
  { id: 'vx-005', image: 'x7-detect' },
  { id: 'vx-018', image: 'x7-aqua' },
  { id: 'vx-030', image: 'sphere-konik' },
]
const { data, status, error, refresh } = await useAsyncData('home', async () => {
  const [banners, categories, deals] = await Promise.all([
    api.get<Banner[]>('/banners'),
    api.get<CategoryWithChildren[]>('/categories'),
    Promise.all(DEALS.map(async (d) => ({
      product: await api.get<Product>(`/products/${d.id}`),
      src: `/images/deals/${d.image}.svg`,
    }))),
  ])
  return { banners, categories, deals }
})

const heroes = computed(() => data.value?.banners.filter((b) => b.placement === 'home-hero') ?? [])
const featuredBanners = computed(() => data.value?.banners.filter((b) => b.placement === 'home-featured') ?? [])
const discover = computed(() => data.value?.banners.filter((b) => b.placement === 'home-discover') ?? [])

/** Referanstaki kategori karuseli sırası: fırsatlar, saç bakımı, süpürge, hava, robot, ıslak zemin, ağız bakımı, bakım ürünleri, aydınlatma */
const tiles = computed<CarouselTile[]>(() => {
  const cats = data.value?.categories ?? []
  const find = (slug: string) => cats.flatMap((c) => [c, ...c.children]).find((c) => c.slug === slug)
  const link = (slug: string): string => {
    const c = find(slug)
    return c?.parentSlug ? `/category/${c.parentSlug}/${c.slug}` : `/category/${slug}`
  }
  const tile = (slug: string, label?: string): CarouselTile | null => {
    const c = find(slug)
    return c ? { label: label ?? c.name, to: link(slug), image: c.image } : null
  }
  const hero = heroes.value[0]
  return [
    hero ? { label: 'Yıl sonu fırsatları', to: '/campaigns', image: hero.image } : null,
    tile('sac-bakimi', 'Saç bakımı'),
    tile('kablosuz-supurge', 'Süpürge'),
    tile('hava-kalitesi', 'Hava temizleyici & Fan'),
    tile('robot-supurge'),
    tile('islak-zemin-temizleyici'),
    tile('agiz-bakimi'),
    tile('sac-bakim-urunleri'),
    tile('aydinlatma'),
  ].filter((t): t is CarouselTile => t !== null)
})

useSeoMeta({
  title: 'Saç bakımı, süpürgeler, hava temizleme ve daha fazlası',
  description: 'DYSNKLON ev teknolojileri: kablosuz süpürgeler, saç bakım makineleri, hava temizleyiciler ve akıllı aydınlatma. Ücretsiz kargo, 14 gün iade.',
  ogTitle: 'DYSNKLON — ev teknolojileri',
  ogType: 'website',
})
</script>

<template>
  <div class="home">
    <StateView v-if="status === 'pending' && !data" state="loading" />
    <StateView v-else-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <template v-else-if="data">
      <HeroCarousel :banners="heroes.slice(0, 1)" />
      <CategoryCarousel :tiles="tiles" />

      <section class="home__section home__section--deals container" aria-labelledby="h-deals">
        <h2 id="h-deals" class="home__title">Öne çıkan fırsatlar</h2>
        <ul class="home__deals">
          <li v-for="d in data.deals" :key="d.product.id">
            <ProductCardCompact :product="d.product" :image="{ src: d.src, alt: d.product.name }" />
          </li>
        </ul>
      </section>

      <section v-if="featuredBanners.length" class="home__section container" aria-labelledby="h-featured">
        <h2 id="h-featured" class="home__title">Öne çıkanlar</h2>
        <ul class="home__two">
          <li v-for="b in featuredBanners" :key="b.id"><PromoCard :banner="b" /></li>
        </ul>
      </section>

      <UspStrip class="home__usp" />

      <section v-if="discover.length" class="home__section home__section--discover container" aria-labelledby="h-discover">
        <h2 id="h-discover" class="home__title">Daha fazlasını keşfedin</h2>
        <ul class="home__three">
          <li v-for="b in discover" :key="b.id"><PromoCard :banner="b" /></li>
        </ul>
      </section>
      <p class="home__note container"><sup>1</sup> Emiş gücü ve çalışma süresi değerleri model ve kullanım koşullarına göre değişiklik gösterebilir.</p>
      <ContactBand />
    </template>
  </div>
</template>

<style scoped>
/* Ölçüler dyson.com.tr 1440px görünümünden alınmıştır (REFERENCE-ANALYSIS.md). */
.home__section { padding-block: 104px 0; }
.home__usp { margin-top: 36px; }
.home__section--discover { padding-top: 40px; }
.home__note { padding-block: 40px 48px; font-size: 0.75rem; line-height: 1.5; color: var(--c-text); }
.home__title { margin-bottom: 26px; font-size: 1.5625rem; font-weight: var(--fw-light); line-height: 1.3; }
.home__deals { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 26px; list-style: none; }
.home__two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 30px; list-style: none; }
.home__three { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 30px; list-style: none; }
@media (max-width: 1023px) {
    .home__three { grid-template-columns: 1fr; }
  .home__deals { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 16px; }
  .home__section { padding-top: 64px; }
}
@media (max-width: 767px) {
  .home__two { grid-template-columns: 1fr; }
}
</style>
