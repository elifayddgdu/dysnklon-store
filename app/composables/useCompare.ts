import type { Product } from '~/types'

export const COMPARE_LIMIT = 3

/** Listeleme kartlarından seçilen, yan yana karşılaştırılacak ürünler */
export function useCompare() {
  const items = useState<Product[]>('compare', () => [])
  const has = (id: string) => items.value.some((p) => p.id === id)
  function set(product: Product, on: boolean): void {
    if (!on) items.value = items.value.filter((p) => p.id !== product.id)
    else if (!has(product.id) && items.value.length < COMPARE_LIMIT) items.value = [...items.value, product]
  }
  return { items, has, set, clear: () => (items.value = []) }
}
