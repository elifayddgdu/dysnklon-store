<script setup lang="ts">
import { ref } from 'vue'
import type { UspDef } from '~/types/ui'
import { usps } from '~/utils/navigation'

const emit = defineEmits<{ open: [usp: UspDef] }>()
const current = ref<UspDef | null>(null)

function onOpen(id: UspDef['id']): void {
  const usp = usps.find((u) => u.id === id)
  if (!usp) return
  current.value = usp
  emit('open', usp)
}
</script>

<template>
  <section class="usp-strip" aria-label="Alışveriş avantajları">
    <ul class="container usp-strip__list">
      <li v-for="u in usps" :key="u.id">
        <UspItem :usp="u" @open="onOpen" />
      </li>
    </ul>
    <UspDialog :usp="current" @close="current = null" />
  </section>
</template>

<style scoped>
.usp-strip { padding-block: 40px 25px; background: var(--c-bg-soft); }
.usp-strip__list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 30px; list-style: none; }
@media (max-width: 1023px) {
  .usp-strip__list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
}
@media (max-width: 479px) {
  .usp-strip__list { grid-template-columns: 1fr; }
}
</style>
