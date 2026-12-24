<script setup lang="ts">
import { ref } from 'vue'

const image = (name: string) => `/images/tiles/${name}.svg`
const tiles = [
  { label: 'Cyclon X9 Aqua', to: '/product/vx-015', image: image('x9') },
  { label: 'Cyclon X7 Aqua', to: '/product/vx-017', image: image('x7') },
  { label: 'Aksesuar ve stant', to: '/category/aksesuar/supurge-aksesuarlari', image: image('stand') },
  { label: 'Zemin temizleme solüsyonu', to: '/category/aksesuar/supurge-aksesuarlari', image: image('solusyon') },
  { label: 'Yedek batarya', to: '/category/aksesuar/supurge-aksesuarlari', image: image('batarya') },
  { label: 'Tüm süpürgeler', to: '/category/supurge', image: image('tumu') },
]
const track = ref<HTMLElement | null>(null)
function scroll(direction: 1 | -1): void {
  track.value?.scrollBy({ left: direction * 290, behavior: 'smooth' })
}
</script>

<template>
  <nav class="container tiles" aria-label="Islak kuru süpürge kısayolları">
    <button type="button" class="tiles__arrow tiles__arrow--prev" aria-label="Önceki" @click="scroll(-1)">‹</button>
    <ul ref="track" class="tiles__track">
      <li v-for="t in tiles" :key="t.label" class="tiles__item">
        <NuxtLink :to="t.to" class="tiles__link">
          <span class="tiles__media"><img :src="t.image" alt=""></span>
          {{ t.label }}
        </NuxtLink>
      </li>
    </ul>
    <button type="button" class="tiles__arrow tiles__arrow--next" aria-label="Sonraki" @click="scroll(1)">›</button>
  </nav>
</template>

<style scoped>
.tiles { position: relative; padding-block: 24px; }
.tiles__track { display: flex; gap: 20px; overflow-x: auto; list-style: none; scrollbar-width: none; }
.tiles__item { flex: 0 0 124px; }
.tiles__link { display: grid; gap: 8px; font-size: var(--fs-small); line-height: 1.45; text-decoration: none; color: var(--c-text-strong); }
.tiles__media { display: grid; place-items: center; aspect-ratio: 1; overflow: hidden; border-radius: 4px; background: var(--c-black); }
.tiles__media img { width: 100%; height: 100%; object-fit: cover; }
.tiles__arrow { position: absolute; top: 68px; z-index: 1; display: none; width: 36px; height: 36px; border: 0; border-radius: 50%; background: var(--c-white); box-shadow: 0 1px 6px rgb(0 0 0 / 25%); font-size: 1.5rem; line-height: 1; cursor: pointer; }
.tiles__arrow--prev { left: 4px; }
.tiles__arrow--next { right: 4px; }
@media (max-width: 900px) {
  .tiles__arrow { display: block; }
}
</style>
