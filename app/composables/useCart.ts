import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'
import { storeToRefs } from 'pinia'
import type { Bundle, Product } from '~/types'
import { useCartStore } from '~/stores/cart'

/** Sepete ekleme akışları: bildirim + mini sepet + hediye ara sayfası */
export function useCart() {
  const store = useCartStore()
  const { items, totals, count, isEmpty, couponCodes } = storeToRefs(store)
  const toast = useToast()
  const ui = useUiStore()

  /**
   * Sepete ekler. `giftFlow`: hediyeli ürünlerde referanstaki gibi "Hediye Fırsatı" ara sayfasına gider.
   */
  function addToCart(product: Product, quantity = 1, options: { openMiniCart?: boolean; giftFlow?: boolean } = {}): boolean {
    if (product.stock <= 0) {
      toast.error('Bu ürün şu anda stokta yok.')
      return false
    }
    const before = store.items.find((i) => i.productId === product.id)?.quantity ?? 0
    const item = store.add(product, quantity)
    if (!item) return false
    if (item.quantity === before) {
      toast.info(`Bu üründen sepete en fazla ${item.maxQuantity} adet eklenebilir.`)
      return false
    }
    if (options.giftFlow && product.giftNote) {
      void navigateTo(`/cart/configure/${product.id}`)
      return true
    }
    if (options.openMiniCart ?? true) ui.openPanel('mini-cart')
    else toast.success('Ürün sepetinize eklendi.', { action: { label: 'Sepete git', to: '/cart' } })
    return true
  }

  function addBundleToCart(bundle: Bundle, products: Product[]): void {
    if (products.some((p) => p.stock <= 0)) {
      toast.error('Paketteki ürünlerden biri stokta yok.')
      return
    }
    store.addBundle(bundle, products)
    ui.openPanel('mini-cart')
  }

  return { items, totals, count, isEmpty, couponCodes, addToCart, addBundleToCart, store }
}
