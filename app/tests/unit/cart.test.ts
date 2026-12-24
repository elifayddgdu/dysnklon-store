import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Bundle, Cart, Product } from '~/types'
import { computeTotals, makeOrderNumber, toCartItem } from '~/utils/cart'
import { displayStatus } from '~/utils/orders'

function product(over: Partial<Product> = {}): Product {
  return {
    id: 'p1', code: 'C1', name: 'Ürün 1', model: 'M1', slug: 'urun-1', shortDescription: '', description: '', highlights: [],
    categorySlug: 'supurge', subcategorySlug: 'kablosuz-supurge', brandSlug: 'cyclon', price: 1000, salePrice: null,
    images: [{ src: '/a.svg', alt: 'a' }], specs: [], rating: 4, reviewCount: 1, stock: 10, featured: false, isNew: false,
    badges: [], color: 'Siyah', colorCount: 1, colors: ['Siyah'], tags: [], createdAt: '2026-01-01T00:00:00Z', ...over,
  }
}

describe('sepet hesaplamaları', () => {
  it('doğrudan indirimi birim fiyata yansıtır', () => {
    const item = toCartItem(product({ salePrice: 800 }), 2)
    expect(item.unitPrice).toBe(800)
    expect(computeTotals([item], [])).toMatchObject({ subtotal: 2000, discount: 400, total: 1600, itemCount: 2 })
  })

  it('kupon yalnızca kod uygulanınca indirim yapar', () => {
    const item = toCartItem(product({ salePrice: 700, couponCode: 'KOD' }), 1)
    expect(item.unitPrice).toBe(1000)
    expect(computeTotals([item], []).total).toBe(1000)
    expect(computeTotals([item], ['KOD']).total).toBe(700)
  })

  it('stok ve adet sınırına uyar', () => {
    expect(toCartItem(product({ stock: 3 }), 9).quantity).toBe(3)
    expect(toCartItem(product({ stock: 50 }), 9).maxQuantity).toBe(5)
  })

  it('sipariş numarası biçimi', () => {
    expect(makeOrderNumber(new Date('2026-12-21T10:00:00Z'))).toMatch(/^VX-20261221-\d{4}$/)
  })

  it('sipariş durumu zamana göre ilerler (simülasyon)', () => {
    const now = Date.parse('2026-12-21T12:00:00Z')
    expect(displayStatus('preparing', '2026-12-21T10:00:00Z', now)).toBe('preparing')
    expect(displayStatus('preparing', '2026-12-20T10:00:00Z', now)).toBe('shipped')
    expect(displayStatus('preparing', '2026-12-17T10:00:00Z', now)).toBe('delivered')
    expect(displayStatus('cancelled', '2026-12-17T10:00:00Z', now)).toBe('cancelled')
  })
})

const backend = vi.hoisted(() => ({ data: {} as object }))
vi.mock('~/composables/useBackend', () => ({ useBackend: () => backend }))

describe('cart store', () => {
  let remote: Cart | null
  const saveCart = vi.fn(async (c: Cart) => {
    remote = c
  })

  beforeEach(() => {
    localStorage.clear()
    remote = null
    saveCart.mockClear()
    backend.data = { getCart: async () => remote, saveCart }
    setActivePinia(createPinia())
  })

  async function stores(uid: string | null) {
    const { useAuthStore } = await import('~/stores/auth')
    const { useCartStore } = await import('~/stores/cart')
    const auth = useAuthStore()
    auth.user = uid ? { uid, email: 'a@b.co', displayName: 'A' } : null
    return { auth, cart: useCartStore() }
  }

  it('eklenen ürün tarayıcıya hemen yazılır (yenilemede kaybolmaz)', async () => {
    const { cart } = await stores(null)
    await cart.load()
    cart.add(product())
    await Promise.resolve()
    await new Promise((r) => setTimeout(r, 0))
    const saved = JSON.parse(localStorage.getItem('dysnklon-guest-cart') ?? '{}')
    expect(saved.items).toHaveLength(1)
    expect(saved.owner).toBeNull()
  })

  it('girişli kullanıcı yenilediğinde adetler ikiye katlanmaz', async () => {
    const { cart } = await stores('u1')
    await cart.load()
    cart.add(product(), 2)
    await new Promise((r) => setTimeout(r, 450))
    setActivePinia(createPinia())
    const again = await stores('u1')
    await again.cart.load()
    expect(again.cart.items[0]?.quantity).toBe(2)
  })

  it('misafir sepeti girişte kayıtlı sepetle birleştirilir', async () => {
    remote = { userId: 'u1', items: [toCartItem(product({ id: 'p2', slug: 'p2' }))], couponCodes: [], updatedAt: '2026-01-01T00:00:00Z' }
    const guest = await stores(null)
    await guest.cart.load()
    guest.cart.add(product())
    await new Promise((r) => setTimeout(r, 0))
    setActivePinia(createPinia())
    const user = await stores('u1')
    await user.cart.load()
    expect(user.cart.items.map((i) => i.productId).sort()).toEqual(['p1', 'p2'])
    expect(saveCart).toHaveBeenCalled()
  })

  it('başka kullanıcının yerel sepeti misafire gösterilmez', async () => {
    localStorage.setItem('dysnklon-guest-cart', JSON.stringify({ owner: 'u9', items: [toCartItem(product())], couponCodes: [], updatedAt: '2026-01-01T00:00:00Z' }))
    const { cart } = await stores(null)
    await cart.load()
    expect(cart.isEmpty).toBe(true)
  })

  it('paketten ürün çıkarılınca diğerinin paket indirimi kalkar ve kupon temizlenir', async () => {
    const { cart } = await stores(null)
    await cart.load()
    const a = product({ id: 'a', slug: 'a', price: 1000 })
    const b = product({ id: 'b', slug: 'b', price: 1000, couponCode: 'BKOD', salePrice: 900 })
    const bundle: Bundle = { id: 'bnd', title: 'A + B', note: '', productIds: ['a', 'b'], bundlePrice: 1500 }
    cart.addBundle(bundle, [a, b])
    expect(cart.totals.total).toBe(1500)
    expect(cart.applyCoupon('bkod').ok).toBe(false)
    cart.remove('a')
    expect(cart.items).toHaveLength(1)
    expect(cart.items[0]?.bundleId).toBeUndefined()
    expect(cart.items[0]?.unitPrice).toBe(1000)
    expect(cart.applyCoupon('BKOD').ok).toBe(true)
    expect(cart.totals.total).toBe(900)
  })
})
