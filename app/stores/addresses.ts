import { useBackend } from '~/composables/useBackend'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Address, AddressInput } from '~/types'
import { useAuthStore } from './auth'

export const useAddressesStore = defineStore('addresses', () => {
  const list = ref<Address[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const defaultAddress = computed(() => list.value.find((a) => a.isDefault) ?? list.value[0] ?? null)

  function uid(): string {
    const auth = useAuthStore()
    if (!auth.user) throw new Error('Oturum bulunamadı.')
    return auth.user.uid
  }

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      list.value = await useBackend().data.listAddresses(uid())
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Adresler yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function save(input: AddressInput, id?: string): Promise<Address> {
    const backend = useBackend()
    const owner = uid()
    const makeDefault = input.isDefault || list.value.length === 0 || (list.value.length === 1 && list.value[0]?.id === id)
    // Yeni varsayılan seçildiyse diğerlerinin varsayılanlığını kaldır
    if (makeDefault) {
      for (const a of list.value.filter((x) => x.isDefault && x.id !== id)) {
        const { id: aid, userId: _u, ...rest } = a
        await backend.data.saveAddress(owner, { ...rest, isDefault: false }, aid)
      }
    }
    const saved = await backend.data.saveAddress(owner, { ...input, isDefault: makeDefault }, id)
    await load()
    return saved
  }

  async function remove(id: string): Promise<void> {
    await useBackend().data.deleteAddress(uid(), id)
    await load()
  }

  function reset(): void {
    list.value = []
  }

  return { list, loading, error, defaultAddress, load, save, remove, reset }
})
