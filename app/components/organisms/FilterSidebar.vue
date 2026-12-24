<script setup lang="ts">
import { computed } from 'vue'
import type { FilterGroup } from '~/types'

const props = defineProps<{ groups: FilterGroup[]; selected: string[]; inStock: boolean; facets: Record<string, number> }>()
const emit = defineEmits<{ 'update:selected': [tags: string[]]; 'update:inStock': [value: boolean]; clear: [] }>()

/** Facet sayılarını seçeneklere ekle; ürün olmayan seçenekleri gizle */
const groupsWithCounts = computed<FilterGroup[]>(() =>
  props.groups
    .map((g) => ({ ...g, options: g.options.map((o) => ({ ...o, count: props.facets[o.value] ?? 0 })).filter((o) => o.count > 0 || props.selected.includes(o.value)) }))
    .filter((g) => g.options.length > 0),
)

function groupSelection(g: FilterGroup): string[] {
  return props.selected.filter((t) => g.options.some((o) => o.value === t))
}

function setGroup(g: FilterGroup, values: string[]): void {
  const others = props.selected.filter((t) => !g.options.some((o) => o.value === t))
  emit('update:selected', [...others, ...values])
}
</script>

<template>
  <aside class="filters" aria-label="Filtreler">
    <BaseSwitch :model-value="inStock" label="Stokta olmayan ürünleri gizle" class="filters__stock" @update:model-value="emit('update:inStock', $event)" />
    <FilterOption
      v-for="g in groupsWithCounts"
      :key="g.key"
      :group="g"
      :model-value="groupSelection(g)"
      @update:model-value="setGroup(g, $event)"
    />
    <BaseButton v-if="selected.length || inStock" variant="link" class="filters__clear" @click="emit('clear')">Tüm filtreleri temizle</BaseButton>
  </aside>
</template>

<style scoped>
.filters { display: grid; align-content: start; gap: 0; }
.filters__stock { padding: 8px 0 22px; border-bottom: 1px solid var(--c-border); }
.filters__clear { justify-self: start; margin-top: 20px; font-size: var(--fs-small); }
</style>
