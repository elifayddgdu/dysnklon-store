<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useProducts, useListingQuery } from '~/composables/useProducts'
import { errorMessage } from '~/composables/useApi'
import { computed, onMounted, ref } from 'vue'
import type { FilterGroup, FilterOptions } from '~/types'
import { colorLabel } from '~/utils/swatches'

const props = withDefaults(defineProps<{ listKey: string; base: FilterOptions; filterGroups?: FilterGroup[]; pageSize?: number; card?: 'product' | 'accessory' }>(), {
  filterGroups: () => [],
  pageSize: 12,
  card: 'product',
})

const { state, update, clearFilters } = useListingQuery()
const { data, status, error, refresh } = await useProducts(props.listKey, () => props.base, { pageSize: props.pageSize })
const ui = useUiStore()

const filtersVisible = ref(true)
const isMobile = ref(false)
onMounted(() => {
  const mq = window.matchMedia('(max-width: 1023px)')
  isMobile.value = mq.matches
  mq.addEventListener('change', (e) => (isMobile.value = e.matches))
})

/** Renk grubu facet'lerden türetilir (her kategoride ortak) */
const colorGroup = computed<FilterGroup | null>(() => {
  if (props.card === 'accessory') return null
  const facets = data.value?.facets ?? {}
  const options = Object.keys(facets)
    .filter((k) => k.startsWith('renk:'))
    .map((k) => ({ value: k, label: colorLabel(k) }))
  return options.length > 1 ? { key: 'renk', label: 'Renk seçeneği', options } : null
})
/** Referanstaki sıra: Tip, Kullanım şekli, Çalışma süresi, Renk seçeneği, Hazne, Ağırlık, Teknoloji */
const groups = computed(() => {
  const list = [...props.filterGroups]
  const tech = list.findIndex((g) => ['hazne', 'agirlik', 'teknoloji'].includes(g.key))
  if (colorGroup.value) list.splice(tech === -1 ? list.length : tech, 0, colorGroup.value)
  return list
})
const total = computed(() => data.value?.pagination.total ?? 0)
const activeCount = computed(() => state.value.tags.length + (state.value.inStock ? 1 : 0))
const loading = computed(() => status.value === 'pending')

function toggleFilters(): void {
  if (isMobile.value) ui.openPanel('filters')
  else filtersVisible.value = !filtersVisible.value
}

function setPage(page: number): void {
  update({ page }, false)
  if (import.meta.client) document.getElementById('listing-top')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="listing-top" class="listing" aria-label="Ürünler">
    <ListingToolbar
      :total="total"
      :sort="state.sort"
      :filters-visible="filtersVisible && !isMobile"
      :active-filter-count="activeCount"
      @update:sort="update({ sort: $event })"
      @toggle-filters="toggleFilters"
    />
    <div class="container listing__body" :class="{ 'listing__body--full': !filtersVisible || isMobile }">
      <div v-show="filtersVisible && !isMobile" id="listing-filters" class="listing__side">
        <FilterSidebar
          :groups="groups"
          :selected="state.tags"
          :in-stock="state.inStock"
          :facets="data?.facets ?? {}"
          @update:selected="update({ tags: $event })"
          @update:in-stock="update({ inStock: $event })"
          @clear="clearFilters"
        />
      </div>
      <div class="listing__main">
        <StateView v-if="error && !data" state="error" :message="errorMessage(error)" @retry="refresh()" />
        <StateView v-else-if="!loading && data && data.items.length === 0" state="empty" title="Bu filtrelere uygun ürün bulunamadı" message="Filtrelerden bazılarını kaldırmayı deneyin.">
          <BaseButton variant="outline" size="sm" @click="clearFilters">Filtreleri temizle</BaseButton>
        </StateView>
        <template v-else>
          <ProductCardGrid :products="data?.items ?? []" :loading="loading && !data" :columns="filtersVisible && !isMobile ? 3 : 4" :card="card" />
          <p v-if="loading && data" class="listing__refresh" role="status"><BaseSpinner size="sm" /> Güncelleniyor…</p>
          <Pagination v-if="data" class="listing__pages" :page="data.pagination.page" :total-pages="data.pagination.totalPages" @update:page="setPage" />
        </template>
      </div>
    </div>

    <ClientOnly>
      <CompareBar v-if="card === 'product'" />
      <AppDrawer :open="ui.isFiltersOpen" title="Filtrele" side="bottom" @close="ui.closePanel()">
        <FilterSidebar
          :groups="groups"
          :selected="state.tags"
          :in-stock="state.inStock"
          :facets="data?.facets ?? {}"
          @update:selected="update({ tags: $event })"
          @update:in-stock="update({ inStock: $event })"
          @clear="clearFilters"
        />
        <template #footer>
          <BaseButton block @click="ui.closePanel()">{{ total }} ürünü göster</BaseButton>
        </template>
      </AppDrawer>
    </ClientOnly>
  </section>
</template>

<style scoped>
.listing { background: var(--c-bg-soft); scroll-margin-top: 0; }
.listing__body { display: grid; grid-template-columns: var(--filter-w) minmax(0, 1fr); gap: 32px; padding-block: 28px 72px; }
.listing__body--full { grid-template-columns: minmax(0, 1fr); }
.listing__side { position: sticky; top: 72px; align-self: start; max-height: calc(100vh - 96px); overflow-y: auto; padding-right: 16px; border-right: 3px solid var(--c-border-strong); }
.listing__refresh { display: flex; align-items: center; gap: 8px; margin-top: 16px; color: var(--c-text-muted); font-size: var(--fs-small); }
.listing__pages { margin-top: 48px; }
</style>
