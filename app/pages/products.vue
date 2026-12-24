<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import { computed } from 'vue'
import type { CategoryDetail, CategoryWithChildren } from '~/types'

const route = useRoute()
const api = useApi()
const category = computed(() => (typeof route.query.category === 'string' ? route.query.category : undefined))

const { data: cats } = await useAsyncData('categories-tree', () => api.get<CategoryWithChildren[]>('/categories'))
const { data: detailWrap } = await useAsyncData(
  () => `products-cat:${category.value ?? 'all'}`,
  async () => ({ detail: category.value ? await api.get<CategoryDetail>(`/categories/${category.value}`) : null }),
  { watch: [category] },
)
const detail = computed(() => detailWrap.value?.detail ?? null)

/** Kategori seçiliyse o kategorinin (veya alt kategorilerinin) filtre grupları birleştirilir */
const filterGroups = computed(() => {
  const d = detail.value
  if (!d) return []
  const source = d.category.filterGroups.length ? [d.category] : d.children
  const map = new Map<string, (typeof source)[number]['filterGroups'][number]>()
  for (const c of source) for (const g of c.filterGroups) {
    const ex = map.get(g.key)
    map.set(g.key, ex ? { ...ex, options: [...ex.options, ...g.options.filter((o) => !ex.options.some((x) => x.value === o.value))] } : g)
  }
  return [...map.values()]
})
const title = computed(() => detail.value?.category.name ?? 'Tüm ürünler')
const crumbs = computed(() => [{ label: 'Ana Sayfa', to: '/' }, ...(detail.value ? [{ label: 'Tüm ürünler', to: '/products' }] : []), { label: title.value }])

useSeoMeta({ title: () => title.value, description: 'DYSNKLON ürün kataloğu: tüm süpürgeler, saç bakım makineleri, hava temizleyiciler ve aksesuarlar.' })
</script>

<template>
  <div>
    <Breadcrumb :items="crumbs" />
    <header class="all-head container">
      <h1 class="all-head__title">{{ title }}</h1>
      <nav v-if="cats" class="all-head__cats" aria-label="Kategoriler">
        <NuxtLink to="/products" class="all-head__chip" :class="{ 'is-active': !category }">Tümü</NuxtLink>
        <NuxtLink v-for="c in cats" :key="c.slug" :to="{ path: '/products', query: { category: c.slug } }" class="all-head__chip" :class="{ 'is-active': category === c.slug }">{{ c.name }}</NuxtLink>
      </nav>
    </header>
    <ProductListing :key="category ?? 'all'" :list-key="`all-${category ?? 'all'}`" :base="{ category }" :filter-groups="filterGroups" />
  </div>
</template>

<style scoped>
.all-head { padding-block: 40px 28px; }
.all-head__title { font-size: var(--fs-h1); }
.all-head__cats { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
.all-head__chip { padding: 10px 14px; border: 1px solid var(--c-border-strong); color: var(--c-text-strong); text-decoration: none; font-size: var(--fs-small); }
.all-head__chip:hover, .all-head__chip.is-active { border-color: var(--c-text-strong); background: var(--c-text-strong); color: var(--c-white); }
</style>
