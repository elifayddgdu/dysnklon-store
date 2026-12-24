<script setup lang="ts">
import { ref } from 'vue'
import type { ImageAsset } from '~/types'

const props = defineProps<{ images: ImageAsset[]; name: string }>()
const index = ref(0)
const zoomOpen = ref(false)
function go(delta: number): void {
  index.value = (index.value + delta + props.images.length) % props.images.length
}
</script>

<template>
  <section class="gallery" :aria-label="`${name} görselleri`">
    <ul class="gallery__thumbs" aria-label="Küçük resimler">
      <li v-for="(img, i) in images" :key="img.src">
        <button type="button" class="gallery__thumb" :class="{ 'is-active': i === index }" :aria-pressed="i === index" :aria-label="`${i + 1}. görseli göster`" @click="index = i">
          <BaseImage :src="img.src" alt="" ratio="1 / 1" fit="contain" />
        </button>
      </li>
    </ul>
    <div class="gallery__main">
      <button type="button" class="gallery__nav gallery__nav--prev" aria-label="Önceki görsel" @click="go(-1)"><BaseIcon name="chevron-left" :size="26" /></button>
      <button type="button" class="gallery__stage" aria-label="Görseli büyüt" @click="zoomOpen = true">
        <BaseImage v-if="images[index]" :src="images[index]!.src" :alt="images[index]!.alt" ratio="1 / 1" fit="contain" background="soft" eager />
        <span class="gallery__zoom-hint"><BaseIcon name="zoom" :size="20" /> Büyüt</span>
      </button>
      <button type="button" class="gallery__nav gallery__nav--next" aria-label="Sonraki görsel" @click="go(1)"><BaseIcon name="chevron-right" :size="26" /></button>
      <ol class="gallery__dots" aria-hidden="true">
        <li v-for="(img, i) in images" :key="img.src" :class="{ 'is-active': i === index }" />
      </ol>
    </div>
    <ImageZoomModal :open="zoomOpen" :images="images" :start="index" @close="zoomOpen = false" />
  </section>
</template>

<style scoped>
.gallery { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 16px; align-items: start; }
.gallery__thumbs { display: grid; gap: 12px; list-style: none; }
.gallery__thumb { display: block; width: 100%; padding: 4px; border: 1px solid var(--c-border); background: var(--c-white); }
.gallery__thumb.is-active { border: 2px solid var(--c-text-strong); }
.gallery__main { position: relative; }
.gallery__stage { position: relative; display: block; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; }
.gallery__zoom-hint { position: absolute; right: 16px; bottom: 16px; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; background: rgb(255 255 255 / 0.9); font-size: var(--fs-xs); }
.gallery__nav { position: absolute; top: 50%; z-index: 1; display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.85); transform: translateY(-50%); }
.gallery__nav--prev { left: 12px; }
.gallery__nav--next { right: 12px; }
.gallery__dots { display: none; }
@media (max-width: 1023px) {
  .gallery { grid-template-columns: 1fr; }
  .gallery__thumbs { display: none; }
  .gallery__dots { display: flex; justify-content: center; gap: 8px; margin-top: 12px; list-style: none; }
  .gallery__dots li { width: 8px; height: 8px; border-radius: 50%; background: var(--c-border-strong); }
  .gallery__dots li.is-active { background: var(--c-text-strong); }
}
</style>
