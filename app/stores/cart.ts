import { useBackend } from '~/composables/useBackend'
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Bundle, Cart, CartItem, Product } from '~/types'
import { computeTotals, MAX_PER_ITEM, toCartItem } from '~/utils/cart'
import { useAuthStore } from './auth'

const GUEST_KEY = 'dysnklon-guest-cart'

export type CouponResult = { ok: true; message: string } | { ok: false; message: string }

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const couponCodes = ref<string[]>([])
  const loaded = ref(false)
  const syncing = ref(false)
  const lastSyncError = ref<string | null>(null)

  const totals = computed(() => computeTotals(items.value, couponCodes.value))
  const count = computed(() => totals.value.itemCount)
  const isEmpty = computed(() => items.value.length === 0)

  function snapshot(uid: string): Cart {
    return { userId: uid, items: items.value, couponCodes: couponCodes.value, updatedAt: new Date().toISOString() }
  }

  /** Tarayıcıdaki kopya; `owner` null ise misafir sepetidir. */
  interface LocalCart {
    owner: string | null
    items: CartItem[]
    couponCodes: string[]
    updatedAt: string
  }

  function readLocal(): LocalCart {
    try {
      const raw = localStorage.getItem(GUEST_KEY)
      const parsed = raw ? (JSON.parse(raw) as Partial<LocalCart>) : {}
      return {
        owner: typeof parsed.owner === 'string' ? parsed.owner : null,
        items: Array.isArray(parsed.items) ? parsed.items : [],
        couponCodes: Array.isArray(parsed.couponCodes) ? parsed.couponCodes : [],
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '1970-01-01T00:00:00.000Z',
      }
    } catch {
      return { owner: null, items: [], couponCodes: [], updatedAt: '1970-01-01T00:00:00.000Z' }
    }
  }

  /** Tarayıcı kopyasını hemen yazar (sayfa yenilense de sepet kaybolmaz). */
  function saveLocal(): void {
    if (import.meta.server || !loaded.value) return
    const owner = useAuthStore().user?.uid ?? null
    const doc: LocalCart = { owner, items: items.value, couponCodes: couponCodes.value, updatedAt: new Date().toISOString() }
    localStorage.setItem(GUEST_KEY, JSON.stringify(doc))
  }

  /** Girişli kullanıcının sepetini Firestore'a kaydeder ("Sepeti kaydetme"). */
  async function persist(): Promise<void> {
    if (import.meta.server || !loaded.value) return
    const auth = useAuthStore()
    saveLocal()
    if (!auth.user) return
    syncing.value = true
    try {
      await useBackend().data.saveCart(snapshot(auth.user.uid))
      lastSyncError.value = null
    } catch (e) {
      lastSyncError.value = e instanceof Error ? e.message : 'Sepet kaydedilemedi.'
    } finally {
      syncing.value = false
    }
  }

  /**
   * Oturum değişince çağrılır.
   * - Misafir: yalnızca sahibi olmayan yerel sepet kullanılır.
   * - Kullanıcı: yerel kopya aynı kullanıcıya aitse en yeni olan (yerel/Firestore) alınır;
   *   yerel kopya misafir sepetiyse kullanıcının kayıtlı sepetiyle birleştirilir.
   */
  async function load(): Promise<void> {
    if (import.meta.server) return
    const auth = useAuthStore()
    const local = readLocal()
    if (!auth.user) {
      items.value = local.owner === null ? local.items : []
      couponCodes.value = local.owner === null ? local.couponCodes : []
      loaded.value = true
      return
    }
    let remote: Cart | null
    try {
      remote = await useBackend().data.getCart(auth.user.uid)
    } catch {
      remote = null
    }
    if (local.owner === auth.user.uid) {
      const useLocal = !remote || local.updatedAt >= remote.updatedAt
      items.value = useLocal ? local.items : remote!.items
      couponCodes.value = useLocal ? local.couponCodes : remote!.couponCodes
    } else {
      const merged = new Map<string, CartItem>()
      for (const i of remote?.items ?? []) merged.set(i.productId, i)
      if (local.owner === null) {
        for (const i of local.items) {
          const ex = merged.get(i.productId)
          merged.set(i.productId, ex ? { ...ex, quantity: Math.min(ex.maxQuantity, ex.quantity + i.quantity) } : i)
        }
      }
      items.value = [...merged.values()]
      couponCodes.value = [...new Set([...(remote?.couponCodes ?? []), ...(local.owner === null ? local.couponCodes : [])])]
    }
    loaded.value = true
    await persist()
  }

  /** Çıkışta yerel sepet temizlenir (kayıtlı sepet hesapta kalır). */
  function resetLocal(): void {
    items.value = []
    couponCodes.value = []
    if (import.meta.client) localStorage.removeItem(GUEST_KEY)
  }

  function add(product: Product, quantity = 1): CartItem | null {
    if (product.stock <= 0) return null
    const existing = items.value.find((i) => i.productId === product.id)
    if (existing) {
      existing.quantity = Math.min(existing.maxQuantity, existing.quantity + quantity)
      return existing
    }
    const item = toCartItem(product, quantity)
    items.value = [...items.value, item]
    return item
  }

  /** "Birlikte al": paket fiyatını ürünlerin liste fiyatı oranında dağıtır. */
  function addBundle(bundle: Bundle, products: Product[]): void {
    const listTotal = products.reduce((s, p) => s + p.price, 0)
    let distributed = 0
    products.forEach((p, idx) => {
      const share = idx === products.length - 1 ? bundle.bundlePrice - distributed : Math.round((bundle.bundlePrice * p.price) / listTotal * 100) / 100
      distributed += share
      const base = toCartItem(p, 1)
      const item: CartItem = { ...base, unitPrice: share, bundleId: bundle.id, quantity: 1, maxQuantity: 1 }
      items.value = [...items.value.filter((i) => i.productId !== p.id), item]
    })
  }

  function setQuantity(productId: string, quantity: number): void {
    const item = items.value.find((i) => i.productId === productId)
    if (!item) return
    item.quantity = Math.max(1, Math.min(item.maxQuantity, MAX_PER_ITEM, quantity))
  }

  /** Paketten bir ürün çıkarılırsa diğerlerinin paket indirimi de kalkar (referanstaki kural). */
  function remove(productId: string): void {
    const item = items.value.find((i) => i.productId === productId)
    items.value = items.value.filter((i) => i.productId !== productId)
    if (item?.bundleId) {
      items.value = items.value.map((i) => {
        if (i.bundleId !== item.bundleId) return i
        const { bundleId: _b, ...rest } = i
        return { ...rest, unitPrice: i.regularUnitPrice, maxQuantity: MAX_PER_ITEM }
      })
    }
    const stillValid = new Set(items.value.map((i) => i.couponCode).filter(Boolean))
    couponCodes.value = couponCodes.value.filter((c) => stillValid.has(c))
  }

  function setGiftAccepted(productId: string, accepted: boolean): void {
    const item = items.value.find((i) => i.productId === productId)
    if (item?.giftNote) item.giftAccepted = accepted
  }

  function clear(): void {
    items.value = []
    couponCodes.value = []
  }

  function applyCoupon(raw: string): CouponResult {
    const code = raw.trim().toUpperCase()
    if (!code) return { ok: false, message: 'Lütfen bir indirim kodu girin.' }
    if (couponCodes.value.includes(code)) return { ok: false, message: 'Bu kod zaten uygulandı.' }
    const matching = items.value.filter((i) => i.couponCode === code)
    if (matching.length === 0) return { ok: false, message: 'Bu kod sepetinizdeki ürünler için geçerli değil.' }
    if (matching.every((i) => i.bundleId)) return { ok: false, message: 'Kupon, paket fiyatlı ürünlerle birleştirilemez.' }
    couponCodes.value = [...couponCodes.value, code]
    return { ok: true, message: `${code} kodu uygulandı.` }
  }

  function removeCoupon(code: string): void {
    couponCodes.value = couponCodes.value.filter((c) => c !== code)
  }

  // Her değişiklikte: tarayıcı kopyası hemen, Firestore kısa bir biriktirmeyle yazılır
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    [items, couponCodes],
    () => {
      if (import.meta.server || !loaded.value) return
      saveLocal()
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => void persist(), 400)
    },
    { deep: true },
  )

  return {
    items, couponCodes, loaded, syncing, lastSyncError, totals, count, isEmpty,
    load, persist, resetLocal, add, addBundle, setQuantity, setGiftAccepted, remove, clear, applyCoupon, removeCoupon,
  }
})
