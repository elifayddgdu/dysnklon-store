<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ImageAsset } from '~/types'

const props = defineProps<{ open: boolean; images: ImageAsset[]; start: number }>()
const emit = defineEmits<{ close: [] }>()
const index = ref(props.start)
const zoomed = ref(false)
watch(() => [props.open, props.start] as const, ([open, start]) => {
  if (open) {
    index.value = start
    zoomed.value = false
  }
})
const current = computed(() => props.images[index.value])
function go(delta: number): void {
  index.value = (index.value + delta + props.images.length) % props.images.length
  zoomed.value = false
}
</script>

<template>
  <AppModal :open="open" title="Ürün görselleri" size="full" tone="dark" hide-title @close="emit('close')">
    <div class="zoom" @keydown.left="go(-1)" @keydown.right="go(1)">
      <button type="button" class="zoom__nav zoom__nav--prev" aria-label="Önceki görsel" @click="go(-1)"><BaseIcon name="chevron-left" :size="32" /></button>
      <button
        v-if="current"
        type="button"
        class="zoom__stage"
        :class="{ 'is-zoomed': zoomed }"
        :aria-label="zoomed ? 'Uzaklaştır' : 'Yakınlaştır'"
        @click="zoomed = !zoomed"
      >
        <img :src="current.src" :alt="current.alt" class="zoom__img">
      </button>
      <button type="button" class="zoom__nav zoom__nav--next" aria-label="Sonraki görsel" @click="go(1)"><BaseIcon name="chevron-right" :size="32" /></button>
      <p class="zoom__count" aria-live="polite">{{ index + 1 }} / {{ images.length }}</p>
    </div>
  </AppModal>
</template>

<style scoped>
.zoom { position: relative; display: grid; place-items: center; height: calc(100vh - 140px); }
.zoom__stage { display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden; padding: 0; border: 0; background: none; cursor: zoom-in; }
.zoom__stage.is-zoomed { cursor: zoom-out; }
.zoom__img { max-height: 100%; max-width: 100%; transition: transform var(--dur) var(--ease); }
.zoom__stage.is-zoomed .zoom__img { transform: scale(2); }
.zoom__nav { position: absolute; top: 50%; z-index: 1; display: grid; place-items: center; width: 52px; height: 52px; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.15); color: var(--c-white); transform: translateY(-50%); }
.zoom__nav--prev { left: 0; }
.zoom__nav--next { right: 0; }
.zoom__count { position: absolute; bottom: -8px; color: var(--c-text-on-dark-muted); font-size: var(--fs-small); }
</style>
