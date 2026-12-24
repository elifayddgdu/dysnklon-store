<script setup lang="ts">
import type { Product } from '~/types'

withDefaults(defineProps<{ title: string; products: Product[]; loading?: boolean; error?: string | null }>(), { loading: false, error: null })
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <section class="rail" :aria-label="title">
    <div class="container">
      <h2 class="rail__title">{{ title }}</h2>
      <StateView v-if="error" state="error" :message="error" @retry="emit('retry')" />
      <ul v-else class="rail__list" :aria-busy="loading">
        <template v-if="loading">
          <li v-for="n in 4" :key="n" aria-hidden="true" class="rail__sk"><BaseSkeleton height="240px" /><BaseSkeleton height="18px" width="80%" /><BaseSkeleton height="18px" width="40%" /></li>
        </template>
        <li v-for="p in products" v-else :key="p.id"><ProductCardCompact :product="p" /></li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.rail { padding-block: 48px; }
.rail__title { margin-bottom: 32px; font-size: var(--fs-h2); }
.rail__list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px; list-style: none; }
.rail__sk { display: grid; gap: 12px; }
@media (max-width: 1023px) {
  .rail__list { grid-auto-flow: column; grid-template-columns: none; grid-auto-columns: 42%; overflow-x: auto; scroll-snap-type: x mandatory; }
  .rail__list > li { scroll-snap-align: start; }
}
@media (max-width: 599px) {
  .rail__list { grid-auto-columns: 72%; gap: 16px; }
}
</style>
