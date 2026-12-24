import { useApi } from '~/composables/useApi'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { CategoryWithChildren, Product } from '~/types'

const RECENT_KEY = 'dysnklon-recently-viewed'

/** Katalog önbelleği: kategori ağacı, ürün önbelleği, son görüntülenenler */
export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<CategoryWithChildren[]>([])
  const productCache = ref<Record<string, Product>>({})
  const recentlyViewed = ref<string[]>([])

  async function ensureCategories(): Promise<CategoryWithChildren[]> {
    if (categories.value.length) return categories.value
    categories.value = await useApi().get<CategoryWithChildren[]>('/categories')
    return categories.value
  }

  function categoryName(slug: string): string {
    for (const c of categories.value) {
      if (c.slug === slug) return c.name
      const child = c.children.find((x) => x.slug === slug)
      if (child) return child.name
    }
    return slug
  }

  function remember(products: Product[]): void {
    for (const p of products) productCache.value[p.id] = p
  }

  /** Önbellekte olmayan ürünleri tek istekte getirir */
  async function getMany(ids: string[]): Promise<Product[]> {
    const missing = ids.filter((id) => !productCache.value[id])
    if (missing.length) {
      const fetched = await useApi().get<Product[]>('/products', { ids: missing, pageSize: 48 })
      remember(fetched)
    }
    return ids.map((id) => productCache.value[id]).filter((p): p is Product => p !== undefined)
  }

  function trackView(id: string): void {
    if (import.meta.server) return
    try {
      const prev = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]') as string[]
      recentlyViewed.value = [id, ...prev.filter((x) => x !== id)].slice(0, 8)
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed.value))
    } catch {
      recentlyViewed.value = [id]
    }
  }

  return { categories, productCache, recentlyViewed, ensureCategories, categoryName, remember, getMany, trackView }
})
