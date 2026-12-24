<script setup lang="ts">
import type { SortOption } from '~/types'
import { SORT_OPTIONS } from '~/composables/useProducts'

defineProps<{ total: number; sort: SortOption; filtersVisible: boolean; activeFilterCount: number }>()
const emit = defineEmits<{ 'update:sort': [value: SortOption]; 'toggle-filters': [] }>()
</script>

<template>
  <div class="toolbar">
    <div class="container toolbar__inner">
      <button type="button" class="toolbar__filters" :aria-expanded="filtersVisible" aria-controls="listing-filters" @click="emit('toggle-filters')">
        <BaseIcon name="sliders" :size="22" />
        <span class="toolbar__label-desktop">{{ filtersVisible ? 'Filtreleri gizle' : 'Filtreleri göster' }}</span>
        <span class="toolbar__label-mobile">Filtrele</span>
        <span v-if="activeFilterCount" class="toolbar__count">({{ activeFilterCount }})</span>
      </button>
      <p class="toolbar__total" role="status">{{ total }} ürün</p>
      <label class="toolbar__sort">
        <span class="toolbar__sort-label">Sırala</span>
        <BaseSelect
          :model-value="sort"
          :options="SORT_OPTIONS"
          :placeholder="''"
          variant="bare"
          aria-label="Sıralama"
          @update:model-value="emit('update:sort', $event as SortOption)"
        />
      </label>
    </div>
  </div>
</template>

<style scoped>
.toolbar { position: sticky; top: 0; z-index: calc(var(--z-sticky) - 1); border-top: 1px solid var(--c-border); border-bottom: 1px solid var(--c-border); background: var(--c-white); }
.toolbar__inner { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; min-height: 56px; }
.toolbar__filters { display: inline-flex; align-items: center; gap: 10px; justify-self: start; padding: 8px 0; border: 0; background: none; font-size: var(--fs-body); font-weight: var(--fw-medium); color: var(--c-text-strong); }
.toolbar__label-mobile { display: none; }
.toolbar__total { font-size: var(--fs-body); }
.toolbar__sort { display: inline-flex; align-items: center; gap: 10px; justify-self: end; min-width: 220px; }
.toolbar__sort-label { font-weight: var(--fw-medium); color: var(--c-text-strong); }
.toolbar__sort :deep(.base-select) { flex: 1; }
@media (max-width: 1023px) {
  .toolbar__label-desktop { display: none; }
  .toolbar__label-mobile { display: inline; }
  .toolbar__inner { grid-template-columns: auto 1fr auto; gap: 12px; }
  .toolbar__total { justify-self: center; font-size: var(--fs-small); }
  .toolbar__sort { min-width: 0; }
  .toolbar__sort-label { display: none; }
}
</style>
