<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useAddressesStore } from '~/stores/addresses'
import { ref } from 'vue'
import type { Address, AddressInput } from '~/types'

const props = defineProps<{ open: boolean; address?: Address | null }>()
const emit = defineEmits<{ close: []; saved: [address: Address] }>()
const store = useAddressesStore()
const toast = useToast()
const saving = ref(false)

async function onSubmit(value: AddressInput): Promise<void> {
  saving.value = true
  try {
    const saved = await store.save(value, props.address?.id)
    toast.success(props.address ? 'Adresiniz güncellendi.' : 'Yeni adresiniz kaydedildi.')
    emit('saved', saved)
    emit('close')
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Adres kaydedilemedi.')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppModal :open="open" :title="address ? 'Adresi düzenle' : 'Yeni adres ekle'" size="md" @close="emit('close')">
    <AddressForm
      :key="address?.id ?? 'new'"
      :initial="address ?? {}"
      :loading="saving"
      :submit-label="address ? 'Değişiklikleri kaydet' : 'Adresi kaydet'"
      @submit="onSubmit"
      @cancel="emit('close')"
    />
  </AppModal>
</template>
