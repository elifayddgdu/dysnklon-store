<script setup lang="ts">
import { computed } from 'vue'
import type { FilterGroup } from '~/types'
import { swatchStyle } from '~/utils/swatches'

const props = withDefaults(defineProps<{ group: FilterGroup; defaultOpen?: boolean }>(), { defaultOpen: true })
const selected = defineModel<string[]>({ default: () => [] })

const selectedCount = computed(() => selected.value.length)

function isChecked(value: string): boolean {
  return selected.value.includes(value)
}

function setChecked(value: string, checked: boolean): void {
  selected.value = checked ? [...selected.value, value] : selected.value.filter((v) => v !== value)
}
</script>

<template>
  <AccordionItem :title="props.group.label" :default-open="props.defaultOpen" size="sm" :heading-level="3">
    <template #title>
      <span>
        {{ group.label }}
        <span v-if="selectedCount" class="filter-option__count">({{ selectedCount }})</span>
        <span class="visually-hidden" role="status">{{ selectedCount }} seçili</span>
      </span>
    </template>
    <ul v-if="group.key === 'renk'" class="filter-option__swatches">
      <li v-for="opt in group.options" :key="opt.value">
        <button
          type="button"
          class="filter-option__swatch"
          :aria-pressed="isChecked(opt.value)"
          :aria-label="opt.label"
          :title="opt.label"
          @click="setChecked(opt.value, !isChecked(opt.value))"
        >
          <span class="filter-option__dot" :style="swatchStyle(opt.value)" />
        </button>
      </li>
    </ul>
    <ul v-else class="filter-option__list">
      <li v-for="opt in group.options" :key="opt.value">
        <BaseCheckbox
          size="sm"
          :model-value="isChecked(opt.value)"
          @update:model-value="setChecked(opt.value, $event)"
        >
          {{ opt.label }}
        </BaseCheckbox>
      </li>
    </ul>
  </AccordionItem>
</template>

<style scoped>
.filter-option__list { display: grid; gap: 20px; padding: 4px 0 8px 6px; list-style: none; }
.filter-option__count { color: var(--c-text-muted); }
.filter-option__swatches { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 0 8px; list-style: none; }
.filter-option__swatch { display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--c-border); background: var(--c-white); }
.filter-option__swatch[aria-pressed='true'] { border: 2px solid var(--c-text-strong); }
.filter-option__dot { width: 22px; height: 22px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15); }
</style>
