<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Banner } from '~/types'

const props = withDefaults(defineProps<{ banners: Banner[]; interval?: number }>(), { interval: 7000 })
const index = ref(0)
const paused = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
const current = computed(() => props.banners[index.value])

function go(i: number): void {
  index.value = (i + props.banners.length) % props.banners.length
}
function start(): void {
  stop()
  if (props.banners.length > 1 && !paused.value) timer = setInterval(() => go(index.value + 1), props.interval)
}
function stop(): void {
  if (timer) clearInterval(timer)
}
function togglePause(): void {
  paused.value = !paused.value
  if (paused.value) stop()
  else start()
}
onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) paused.value = true
  start()
})
onBeforeUnmount(stop)
</script>

<template>
  <div class="hcar" role="region" aria-roledescription="döngü" aria-label="Öne çıkan kampanyalar" @mouseenter="stop" @mouseleave="start" @focusin="stop">
    <Transition name="hcar" mode="out-in">
      <HeroBanner v-if="current" :key="current.id" :banner="current" :heading-level="index === 0 ? 1 : 2" :eager="index === 0" />
    </Transition>
    <div v-if="banners.length > 1" class="hcar__controls container">
      <div class="hcar__dots" role="tablist" aria-label="Slayt seç">
        <button
          v-for="(b, i) in banners"
          :key="b.id"
          type="button"
          role="tab"
          class="hcar__dot"
          :class="{ 'is-active': i === index }"
          :aria-selected="i === index"
          :aria-label="`${i + 1}. slayt: ${b.titleEmphasis ?? b.title}`"
          @click="go(i)"
        />
      </div>
      <button type="button" class="hcar__pause" :aria-label="paused ? 'Döngüyü başlat' : 'Döngüyü duraklat'" @click="togglePause">
        <BaseIcon :name="paused ? 'play' : 'pause'" :size="18" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.hcar { position: relative; background: var(--c-black); }
.hcar__controls { position: absolute; left: 0; right: 0; bottom: 20px; display: flex; align-items: center; justify-content: space-between; pointer-events: none; }
.hcar__dots { display: flex; gap: 10px; pointer-events: auto; }
.hcar__dot { width: 28px; height: 3px; padding: 0; border: 0; background: rgb(255 255 255 / 0.4); }
.hcar__dot.is-active { background: var(--c-white); }
.hcar__pause { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 50%; background: rgb(255 255 255 / 0.2); color: var(--c-white); pointer-events: auto; }
.hcar-enter-active, .hcar-leave-active { transition: opacity var(--dur-slow) var(--ease); }
.hcar-enter-from, .hcar-leave-to { opacity: 0; }
@media (max-width: 767px) {
  .hcar__controls { top: 16px; bottom: auto; }
}
</style>
