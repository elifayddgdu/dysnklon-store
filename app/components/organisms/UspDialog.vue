<script setup lang="ts">
import type { UspDef } from '~/types/ui'

defineProps<{ usp: UspDef | null }>()
const emit = defineEmits<{ close: [] }>()
const links: Record<UspDef['id'], string> = { shipping: '/returns', returns: '/returns', installments: '/faq', warranty: '/warranty' }
</script>

<template>
  <AppModal :open="usp !== null" :title="usp?.title ?? ''" size="sm" @close="emit('close')">
    <div v-if="usp" class="usp-dialog">
      <BaseIcon :name="usp.icon" :size="48" :stroke-width="1.1" />
      <p>{{ usp.detail }}</p>
      <BaseButton variant="link" :to="links[usp.id]" @click="emit('close')">Ayrıntılı bilgi</BaseButton>
    </div>
  </AppModal>
</template>

<style scoped>
.usp-dialog { display: grid; gap: 16px; justify-items: start; line-height: 1.6; }
</style>
