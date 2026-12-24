<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useConfirm } from '~/composables/useConfirm'
import { useAddressesStore } from '~/stores/addresses'
import { onMounted, ref } from 'vue'
import type { Address } from '~/types'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Adreslerim', robots: 'noindex' })

const store = useAddressesStore()
const { confirm } = useConfirm()
const toast = useToast()
const modal = ref<{ open: boolean; address: Address | null }>({ open: false, address: null })
onMounted(() => store.load())

async function remove(a: Address): Promise<void> {
  if (!(await confirm({ title: 'Adresi sil', message: `"${a.title}" adresi silinsin mi? Bu işlem geri alınamaz.`, confirmLabel: 'Sil', danger: true }))) return
  try {
    await store.remove(a.id)
    toast.info('Adres silindi.')
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Adres silinemedi.')
  }
}
</script>

<template>
  <div class="adr">
    <div class="adr__head">
      <h1 class="adr__title">Adreslerim</h1>
      <BaseButton size="sm" icon-left="plus" @click="modal = { open: true, address: null }">Yeni adres ekle</BaseButton>
    </div>
    <StateView v-if="store.loading" state="loading" title="Adresleriniz yükleniyor…" />
    <StateView v-else-if="store.error" state="error" :message="store.error" @retry="store.load()" />
    <StateView v-else-if="!store.list.length" state="empty" icon="location" title="Kayıtlı adresiniz yok" message="Ödeme adımlarını hızlandırmak için bir teslimat adresi ekleyin." />
    <ul v-else class="adr__list">
      <li v-for="a in store.list" :key="a.id"><AddressCard :address="a" @edit="modal = { open: true, address: a }" @remove="remove(a)" /></li>
    </ul>
    <AddressModal :open="modal.open" :address="modal.address" @close="modal.open = false" />
  </div>
</template>

<style scoped>
.adr { display: grid; gap: 24px; }
.adr__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.adr__title { font-size: var(--fs-h1); }
.adr__list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; list-style: none; }
@media (max-width: 767px) {
  .adr__list { grid-template-columns: 1fr; }
}
</style>
