<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    count?: number | null
    size?: number
    showValue?: boolean
  }>(),
  { count: null, size: 20, showValue: true },
)

const emit = defineEmits<{ 'count-click': [] }>()

const clamped = computed(() => Math.min(5, Math.max(0, props.value)))
/** Her yıldızın doluluk yüzdesi (0–100) */
const fills = computed(() =>
  Array.from({ length: 5 }, (_, i) => Math.round(Math.min(1, Math.max(0, clamped.value - i)) * 100)),
)
const label = computed(() =>
  props.count !== null
    ? `5 üzerinden ${clamped.value.toFixed(1)} yıldız, ${props.count} değerlendirme`
    : `5 üzerinden ${clamped.value.toFixed(1)} yıldız`,
)
const starPath = 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'
</script>

<template>
  <span class="base-rating">
    <span class="base-rating__stars" role="img" :aria-label="label">
      <span v-for="(fill, i) in fills" :key="i" class="base-rating__star" :style="{ width: `${size}px`, height: `${size}px` }">
        <svg viewBox="0 0 24 24" class="base-rating__bg" aria-hidden="true"><path :d="starPath" /></svg>
        <span class="base-rating__clip" :style="{ width: `${fill}%` }">
          <svg viewBox="0 0 24 24" class="base-rating__fg" :style="{ width: `${size}px`, height: `${size}px` }" aria-hidden="true"><path :d="starPath" /></svg>
        </span>
      </span>
    </span>
    <span v-if="showValue" class="base-rating__value" aria-hidden="true">{{ clamped.toFixed(1) }}</span>
    <button v-if="count !== null" type="button" class="base-rating__count" @click="emit('count-click')">
      <span aria-hidden="true">({{ count }})</span>
      <span class="visually-hidden">Değerlendirmeleri gör</span>
    </button>
  </span>
</template>

<style scoped>
.base-rating {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: var(--fs-small);
  color: var(--c-text);
}
.base-rating__stars {
  display: inline-flex;
  gap: 1px;
}
.base-rating__star {
  position: relative;
  display: inline-block;
}
.base-rating__bg { width: 100%; height: 100%; fill: var(--c-star-empty); }
.base-rating__clip {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
}
.base-rating__fg { fill: var(--c-star); max-width: none; }
.base-rating__count {
  padding: 0;
  border: 0;
  background: none;
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
