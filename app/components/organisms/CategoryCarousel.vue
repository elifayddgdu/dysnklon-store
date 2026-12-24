<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { CarouselTile } from '~/types/ui'

withDefaults(defineProps<{ tiles: CarouselTile[]; label?: string; tone?: 'soft' | 'dark' }>(), { label: undefined, tone: 'soft' })
const track = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(true)

function update(): void {
  const el = track.value
  if (!el) return
  canPrev.value = el.scrollLeft > 4
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 4
}
function scroll(dir: 1 | -1): void {
  track.value?.scrollBy({ left: dir * track.value.clientWidth * 0.8, behavior: 'smooth' })
}
onMounted(update)
</script>

<template>
  <section class="ccar" :aria-label="label ?? 'Kategoriler'">
    <div class="container ccar__wrap">
      <ul ref="track" class="ccar__track" @scroll.passive="update">
        <li v-for="t in tiles" :key="t.to" class="ccar__item"><CategoryTile :label="t.label" :to="t.to" :image="t.image" :tone="tone" /></li>
      </ul>
      <button v-if="canPrev" type="button" class="ccar__btn ccar__btn--prev" aria-label="Önceki kategoriler" @click="scroll(-1)"><BaseIcon name="chevron-left" :size="28" /></button>
      <button v-if="canNext" type="button" class="ccar__btn ccar__btn--next" aria-label="Sonraki kategoriler" @click="scroll(1)"><BaseIcon name="chevron-right" :size="28" /></button>
    </div>
  </section>
</template>

<style scoped>
.ccar { padding-block: 41px 0; }
.ccar__wrap { position: relative; }
.ccar__track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 5 * 31px) / 6); gap: 31px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; list-style: none; }
.ccar__track::-webkit-scrollbar { display: none; }
.ccar__item { scroll-snap-align: start; }
.ccar__btn { position: absolute; top: 82px; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgb(85 85 85 / 0.8); color: var(--c-white); }
.ccar__btn--prev { left: calc(var(--gutter) + 10px); }
.ccar__btn--next { right: calc(var(--gutter) + 10px); }
@media (max-width: 1023px) {
  .ccar__track { grid-auto-columns: calc((100% - 3 * 20px) / 4.3); gap: 20px; }
}
@media (max-width: 599px) {
  .ccar__track { grid-auto-columns: 118px; gap: 13px; }
  .ccar__btn { top: 36px; width: 40px; height: 40px; }
}
</style>
