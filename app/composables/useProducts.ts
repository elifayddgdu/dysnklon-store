import { useApi } from '~/composables/useApi'
import { computed, type Ref } from 'vue'
import type { FilterOptions, Pagination, Product, SortOption } from '~/types'

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'En yeni' },
  { value: 'popular', label: 'En çok değerlendirilen' },
  { value: 'rating', label: 'En yüksek puan' },
  { value: 'price-asc', label: 'Fiyat (artan)' },
  { value: 'price-desc', label: 'Fiyat (azalan)' },
]

export interface ListingState {
  tags: string[]
  sort: SortOption
  page: number
  inStock: boolean
  minPrice?: number
  maxPrice?: number
}

/** URL sorgusu ↔ filtre durumu (paylaşılabilir, geri tuşuyla uyumlu listeleme) */
export function useListingQuery() {
  const route = useRoute()
  const router = useRouter()

  const state = computed<ListingState>(() => {
    const q = route.query
    const str = (k: string): string | undefined => (typeof q[k] === 'string' ? (q[k] as string) : undefined)
    const sort = str('sort')
    const num = (k: string): number | undefined => {
      const n = Number(str(k))
      return Number.isFinite(n) && str(k) !== undefined ? n : undefined
    }
    return {
      tags: str('tags')?.split(',').filter(Boolean) ?? [],
      sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortOption) : 'newest',
      page: Math.max(1, Math.floor(num('page') ?? 1)),
      inStock: str('inStock') === 'true',
      ...(num('minPrice') !== undefined ? { minPrice: num('minPrice') } : {}),
      ...(num('maxPrice') !== undefined ? { maxPrice: num('maxPrice') } : {}),
    }
  })

  function update(patch: Partial<ListingState>, resetPage = true): void {
    const next = { ...state.value, ...patch, ...(resetPage && patch.page === undefined ? { page: 1 } : {}) }
    const query = new Map<string, string>()
    for (const [k, v] of Object.entries(route.query)) if (typeof v === 'string') query.set(k, v)
    const set = (k: string, v: string | undefined): void => {
      if (v === undefined || v === '') query.delete(k)
      else query.set(k, v)
    }
    set('tags', next.tags.join(',') || undefined)
    set('sort', next.sort === 'newest' ? undefined : next.sort)
    set('page', next.page > 1 ? String(next.page) : undefined)
    set('inStock', next.inStock ? 'true' : undefined)
    set('minPrice', next.minPrice !== undefined ? String(next.minPrice) : undefined)
    set('maxPrice', next.maxPrice !== undefined ? String(next.maxPrice) : undefined)
    void router.push({ query: Object.fromEntries(query) })
  }

  function clearFilters(): void {
    update({ tags: [], inStock: false, minPrice: undefined, maxPrice: undefined })
  }

  return { state, update, clearFilters }
}

/** Ürün listesi verisi: SSR'de yüklenir, URL değiştikçe yeniden çekilir. */
export function useProducts(key: Ref<string> | string, base: () => FilterOptions, options: { pageSize?: number; endpoint?: string } = {}) {
  const api = useApi()
  const { state } = useListingQuery()
  const keyRef = computed(() => (typeof key === 'string' ? key : key.value))
  const asyncKey = computed(() => `products:${keyRef.value}:${JSON.stringify(base())}:${JSON.stringify(state.value)}`)

  const result = useAsyncData(
    asyncKey,
    async () => {
      const env = await api.getEnvelope<Product[]>(options.endpoint ?? '/products', {
        ...base(),
        tags: state.value.tags,
        sort: state.value.sort,
        page: state.value.page,
        pageSize: options.pageSize ?? 12,
        inStock: state.value.inStock || undefined,
        minPrice: state.value.minPrice,
        maxPrice: state.value.maxPrice,
      })
      return { items: env.data, pagination: env.pagination as Pagination, facets: env.facets ?? {} }
    },
    { watch: [asyncKey] },
  )
  return result
}
