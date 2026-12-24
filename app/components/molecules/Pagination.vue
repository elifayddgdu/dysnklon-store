<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ page: number; totalPages: number; window?: number }>(), { window: 2 })
const emit = defineEmits<{ 'update:page': [page: number] }>()

type Slot = number | 'gap'

const slots = computed<Slot[]>(() => {
  const { page, totalPages, window: w } = props
  const pages = new Set<number>([1, totalPages])
  for (let p = page - w; p <= page + w; p++) if (p >= 1 && p <= totalPages) pages.add(p)
  const sorted = [...pages].sort((a, b) => a - b)
  const result: Slot[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (i > 0 && prev !== undefined && p - prev > 1) result.push('gap')
    result.push(p)
  })
  return result
})

function go(p: number): void {
  if (p >= 1 && p <= props.totalPages && p !== props.page) emit('update:page', p)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Sayfalama">
    <ul class="pagination__list">
      <li>
        <button type="button" class="pagination__btn" :disabled="page <= 1" aria-label="Önceki sayfa" @click="go(page - 1)">
          <BaseIcon name="chevron-left" :size="20" />
        </button>
      </li>
      <li v-for="(s, i) in slots" :key="`${s}-${i}`">
        <span v-if="s === 'gap'" class="pagination__gap" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          class="pagination__btn"
          :class="{ 'is-current': s === page }"
          :aria-current="s === page ? 'page' : undefined"
          :aria-label="`Sayfa ${s}`"
          @click="go(s)"
        >
          {{ s }}
        </button>
      </li>
      <li>
        <button type="button" class="pagination__btn" :disabled="page >= totalPages" aria-label="Sonraki sayfa" @click="go(page + 1)">
          <BaseIcon name="chevron-right" :size="20" />
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.pagination__list { display: flex; justify-content: center; align-items: center; gap: 6px; list-style: none; }
.pagination__btn {
  display: grid;
  place-items: center;
  min-width: 44px;
  height: 44px;
  padding: 0 8px;
  border: 0;
  background: none;
  font-size: var(--fs-body);
}
.pagination__btn:hover:not(:disabled) { text-decoration: underline; }
.pagination__btn.is-current { font-weight: var(--fw-semibold); border-bottom: 2px solid var(--c-text-strong); }
.pagination__btn:disabled { color: var(--c-border-strong); cursor: not-allowed; }
.pagination__gap { padding: 0 4px; color: var(--c-text-muted); }
</style>
