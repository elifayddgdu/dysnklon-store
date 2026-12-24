import type { Address, AddressInput, Cart, FavoritesDoc, Order, Review, User } from '~/types'

export interface AuthUser {
  uid: string
  email: string
  displayName: string
}

export interface AuthBackend {
  /** Oturum değişikliklerini dinler; aboneliği iptal eden fonksiyon döner */
  onChange(cb: (user: AuthUser | null) => void): () => void
  register(email: string, password: string, displayName: string): Promise<AuthUser>
  login(email: string, password: string): Promise<AuthUser>
  loginWithGoogle(): Promise<AuthUser>
  logout(): Promise<void>
  resetPassword(email: string): Promise<void>
  updateDisplayName(displayName: string): Promise<void>
}

/**
 * Kullanıcıya özel veri işlemleri. Her yöntem `uid` alır ve yalnızca o kullanıcının verisine dokunur.
 * Firebase modunda bu, Firestore güvenlik kurallarıyla da sunucu tarafında zorlanır.
 */
export interface DataBackend {
  getUser(uid: string): Promise<User | null>
  saveUser(user: User): Promise<void>
  getCart(uid: string): Promise<Cart | null>
  saveCart(cart: Cart): Promise<void>
  listOrders(uid: string): Promise<Order[]>
  getOrder(uid: string, orderId: string): Promise<Order | null>
  createOrder(order: Omit<Order, 'id'>): Promise<Order>
  getFavorites(uid: string): Promise<FavoritesDoc | null>
  saveFavorites(doc: FavoritesDoc): Promise<void>
  listAddresses(uid: string): Promise<Address[]>
  saveAddress(uid: string, input: AddressInput, id?: string): Promise<Address>
  deleteAddress(uid: string, id: string): Promise<void>
  listReviews(productId: string): Promise<Review[]>
  createReview(review: Omit<Review, 'id'>): Promise<Review>
}

export interface Backend {
  mode: 'firebase' | 'local'
  auth: AuthBackend
  data: DataBackend
}

/** Kullanıcıya gösterilecek Türkçe hata */
export class BackendError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'unknown',
  ) {
    super(message)
    this.name = 'BackendError'
  }
}
