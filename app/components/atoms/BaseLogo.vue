<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'light' | 'dark'; height?: number }>(), { tone: 'light', height: 26 })
</script>

<template>
  <!-- DYSNKLON wordmark: yalın, geometrik ve tema uyumlu. -->
  <svg
    class="base-logo"
    :class="`base-logo--${tone}`"
    viewBox="0 0 190 34"
    :height="height"
    role="img"
    aria-label="DYSNKLON"
  >
    <text x="2" y="26" fill="currentColor" font-family="Jost, sans-serif" font-weight="600" font-size="25" letter-spacing="-0.9">dysnklon</text>
  </svg>
</template>

<style scoped>
.base-logo {
  display: block;
  width: auto;
}
.base-logo--light {
  color: var(--c-white);
}
.base-logo--dark {
  color: var(--c-black);
}
</style>
