import type { Address, AddressInput, Cart, FavoritesDoc, Order, Review, User } from '~/types'
import { BackendError, type AuthUser, type Backend } from './types'

/**
 * YEREL DEMO MODU — Firebase yapılandırması (.env) yokken devreye girer.
 * Firebase ile aynı arayüzü tarayıcının localStorage'ı üzerinde uygular; böylece proje
 * Firebase hesabı olmadan da uçtan uca denenebilir. Şifreler SHA-256 ile özetlenir.
 * Üretim için değildir: veriler yalnızca bu tarayıcıda saklanır.
 */
interface StoredUser extends AuthUser {
  passwordHash: string
}
interface LocalDb {
  users: StoredUser[]
  profiles: Record<string, User>
  carts: Record<string, Cart>
  orders: Order[]
  favorites: Record<string, FavoritesDoc>
  addresses: Address[]
  reviews: Review[]
}

const DB_KEY = 'dysnklon-demo-db'
const SESSION_KEY = 'dysnklon-demo-session'

const empty = (): LocalDb => ({ users: [], profiles: {}, carts: {}, orders: [], favorites: {}, addresses: [], reviews: [] })

function read(): LocalDb {
  try {
    const raw = localStorage.getItem(DB_KEY)
    return raw ? { ...empty(), ...(JSON.parse(raw) as Partial<LocalDb>) } : empty()
  } catch {
    return empty()
  }
}

function write(db: LocalDb): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

async function hash(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`dysnklon:${text}`))
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('')
}

const uid = (): string => `u_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`
const id = (prefix: string): string => `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
const delay = (ms = 250): Promise<void> => new Promise((r) => setTimeout(r, ms))
const publicUser = (u: StoredUser): AuthUser => ({ uid: u.uid, email: u.email, displayName: u.displayName })

/** Kural kontrolü: Firestore kurallarının yerel karşılığı */
function assertOwner(sessionUid: string | null, ownerUid: string): void {
  if (!sessionUid || sessionUid !== ownerUid) throw new BackendError('Bu işlem için yetkiniz yok.', 'permission-denied')
}

export function createLocalBackend(): Backend {
  const listeners = new Set<(u: AuthUser | null) => void>()
  const session = (): string | null => localStorage.getItem(SESSION_KEY)
  const current = (): AuthUser | null => {
    const s = session()
    const u = s ? read().users.find((x) => x.uid === s) : undefined
    return u ? publicUser(u) : null
  }
  const emit = (): void => {
    const u = current()
    listeners.forEach((cb) => cb(u))
  }

  return {
    mode: 'local',
    auth: {
      onChange(cb) {
        listeners.add(cb)
        queueMicrotask(() => cb(current()))
        return () => listeners.delete(cb)
      },
      async register(email, password, displayName) {
        await delay()
        const db = read()
        const normalized = email.trim().toLowerCase()
        if (db.users.some((u) => u.email === normalized)) throw new BackendError('Bu e-posta adresiyle zaten bir hesap var.', 'auth/email-already-in-use')
        const user: StoredUser = { uid: uid(), email: normalized, displayName, passwordHash: await hash(password) }
        db.users.push(user)
        write(db)
        localStorage.setItem(SESSION_KEY, user.uid)
        emit()
        return publicUser(user)
      },
      async login(email, password) {
        await delay()
        const user = read().users.find((u) => u.email === email.trim().toLowerCase())
        if (!user || user.passwordHash !== (await hash(password))) throw new BackendError('E-posta adresi veya şifre hatalı.', 'auth/invalid-credential')
        localStorage.setItem(SESSION_KEY, user.uid)
        emit()
        return publicUser(user)
      },
      async loginWithGoogle() {
        throw new BackendError('Google ile giriş yalnızca Firebase yapılandırıldığında kullanılabilir (demo modu).', 'unsupported')
      },
      async logout() {
        localStorage.removeItem(SESSION_KEY)
        emit()
      },
      async resetPassword(email) {
        await delay()
        // Gerçek e-posta gönderilmez; kullanıcı numaralandırmasını önlemek için her durumda başarılı döner.
        void email
      },
      async updateDisplayName(displayName) {
        const db = read()
        const u = db.users.find((x) => x.uid === session())
        if (!u) throw new BackendError('Oturum bulunamadı.', 'no-session')
        u.displayName = displayName
        write(db)
        emit()
      },
    },
    data: {
      async getUser(id) {
        assertOwner(session(), id)
        return read().profiles[id] ?? null
      },
      async saveUser(user) {
        assertOwner(session(), user.uid)
        const db = read()
        db.profiles[user.uid] = { ...db.profiles[user.uid], ...user }
        write(db)
      },
      async getCart(id) {
        assertOwner(session(), id)
        return read().carts[id] ?? null
      },
      async saveCart(cart) {
        assertOwner(session(), cart.userId)
        const db = read()
        db.carts[cart.userId] = cart
        write(db)
      },
      async listOrders(id) {
        assertOwner(session(), id)
        await delay(150)
        return read().orders.filter((o) => o.userId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      },
      async getOrder(uidArg, orderId) {
        assertOwner(session(), uidArg)
        const o = read().orders.find((x) => x.id === orderId || x.orderNumber === orderId)
        return o && o.userId === uidArg ? o : null
      },
      async createOrder(order) {
        assertOwner(session(), order.userId)
        if (order.status !== 'preparing' || order.items.length === 0) throw new BackendError('Sipariş oluşturulamadı.', 'invalid-argument')
        const db = read()
        const saved: Order = { ...order, id: id('ord') }
        db.orders.push(saved)
        write(db)
        return saved
      },
      async getFavorites(id) {
        assertOwner(session(), id)
        return read().favorites[id] ?? null
      },
      async saveFavorites(fav) {
        assertOwner(session(), fav.userId)
        const db = read()
        db.favorites[fav.userId] = fav
        write(db)
      },
      async listAddresses(id) {
        assertOwner(session(), id)
        return read().addresses.filter((a) => a.userId === id)
      },
      async saveAddress(uidArg, input: AddressInput, addressId) {
        assertOwner(session(), uidArg)
        const db = read()
        const existing = addressId ? db.addresses.find((a) => a.id === addressId) : undefined
        if (existing && existing.userId !== uidArg) throw new BackendError('Bu işlem için yetkiniz yok.', 'permission-denied')
        const saved: Address = { ...input, userId: uidArg, id: existing?.id ?? id('adr') }
        db.addresses = [...db.addresses.filter((a) => a.id !== saved.id), saved]
        write(db)
        return saved
      },
      async deleteAddress(uidArg, addressId) {
        assertOwner(session(), uidArg)
        const db = read()
        const a = db.addresses.find((x) => x.id === addressId)
        if (a && a.userId !== uidArg) throw new BackendError('Bu işlem için yetkiniz yok.', 'permission-denied')
        db.addresses = db.addresses.filter((x) => x.id !== addressId)
        write(db)
      },
      async listReviews(productId) {
        return read().reviews.filter((r) => r.productId === productId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      },
      async createReview(review) {
        assertOwner(session(), review.userId)
        const db = read()
        const saved: Review = { ...review, id: id('rev') }
        db.reviews.push(saved)
        write(db)
        return saved
      },
    },
  }
}
