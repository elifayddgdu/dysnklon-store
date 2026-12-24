<script setup lang="ts">
import { useConfirm } from '~/composables/useConfirm'
const { state, settle } = useConfirm()
</script>

<template>
  <AppModal :open="state.open" :title="state.title" size="sm" @close="settle(false)">
    <p class="confirm__msg">{{ state.message }}</p>
    <template #footer>
      <BaseButton variant="secondary" size="sm" @click="settle(false)">{{ state.cancelLabel ?? 'Vazgeç' }}</BaseButton>
      <BaseButton :variant="state.danger ? 'dark' : 'primary'" size="sm" @click="settle(true)">{{ state.confirmLabel ?? 'Onayla' }}</BaseButton>
    </template>
  </AppModal>
</template>

<style scoped>
.confirm__msg { line-height: 1.6; }
</style>
