import { useBackend } from '~/composables/useBackend'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { FavoriteItem } from '~/types'
import { useAuthStore } from './auth'

/** Favoriler girişli kullanıcıya aittir ve Firestore `favorites/{uid}` belgesinde tutulur. */
export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref<FavoriteItem[]>([])
  const loaded = ref(false)

  const ids = computed(() => new Set(items.value.map((i) => i.productId)))
  const count = computed(() => items.value.length)

  function has(productId: string): boolean {
    return ids.value.has(productId)
  }

  async function load(): Promise<void> {
    const auth = useAuthStore()
    if (!auth.user) {
      items.value = []
      loaded.value = true
      return
    }
    const doc = await useBackend().data.getFavorites(auth.user.uid)
    items.value = doc?.items ?? []
    loaded.value = true
  }

  /** true: eklendi, false: çıkarıldı. Giriş yoksa hata fırlatır (arayüz giriş penceresi açar). */
  async function toggle(productId: string): Promise<boolean> {
    const auth = useAuthStore()
    if (!auth.user) throw new Error('Favorilere eklemek için giriş yapın.')
    const adding = !has(productId)
    const previous = items.value
    items.value = adding
      ? [...items.value, { productId, addedAt: new Date().toISOString() }]
      : items.value.filter((i) => i.productId !== productId)
    try {
      await useBackend().data.saveFavorites({ userId: auth.user.uid, items: items.value })
    } catch (e) {
      items.value = previous // iyimser güncellemeyi geri al
      throw e
    }
    return adding
  }

  function reset(): void {
    items.value = []
    loaded.value = false
  }

  return { items, loaded, ids, count, has, load, toggle, reset }
})
