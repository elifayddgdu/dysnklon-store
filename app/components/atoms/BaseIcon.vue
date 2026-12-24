<script setup lang="ts">
import { computed } from 'vue'
import { icons, type IconDef, type IconName } from '~/utils/icons'

const props = withDefaults(
  defineProps<{
    name: IconName
    size?: number | string
    /** Erişilebilir etiket; verilmezse ikon dekoratif sayılır (aria-hidden). */
    label?: string
    strokeWidth?: number
  }>(),
  { size: 24, label: undefined, strokeWidth: 1.5 },
)

const def = computed<IconDef>(() => icons[props.name])
const px = computed(() => (typeof props.size === 'number' ? `${props.size}px` : props.size))
</script>

<template>
  <svg
    class="base-icon"
    viewBox="0 0 24 24"
    :width="px"
    :height="px"
    :fill="def.fill ? 'currentColor' : 'none'"
    :stroke="def.fill ? 'none' : 'currentColor'"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
  >
    <path v-for="(d, i) in def.paths" :key="i" :d="d" />
  </svg>
</template>

<style scoped>
.base-icon {
  flex-shrink: 0;
}
</style>
