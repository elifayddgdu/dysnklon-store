/**
 * Nuxt uygulaması ve Express API'nin ortak kullandığı merkezi tipler.
 * Kural: `any` yok. Bilinmeyen veri `unknown` olarak alınır ve daraltılır.
 */

// ---------- Ortak ----------

export type ISODateString = string
export type Slug = string

/** Para tutarları her zaman TL cinsinden, kuruş hassasiyetinde number. */
export type Money = number

export interface ImageAsset {
  src: string
  alt: string
  /** Kaynak / lisans bilgisi (ör. "Unsplash License – Fotoğrafçı adı") */
  credit?: string
}

// ---------- Katalog ----------

export type BadgeTone = 'coupon' | 'exclusive' | 'new' | 'bestseller' | 'limited'

export interface ProductBadge {
  label: string
  tone: BadgeTone
}

export interface ProductSpec {
  label: string
  value: string
}

export interface ProductVariantLink {
  label: string
  productId: string
}

export interface Product {
  id: string
  /** Ürün kodu (sepette "Ürün kodu: …" olarak gösterilir) */
  code: string
  name: string
  /** Kısa model adı (ör. "Cyclon X9 Absolute") */
  model: string
  slug: Slug
  shortDescription: string
  description: string
  /** Liste kartında kalın vurgulu gösterilen kısa özellik maddeleri */
  highlights: string[]
  categorySlug: Slug
  subcategorySlug?: Slug
  brandSlug: Slug
  /** Liste fiyatı */
  price: Money
  /**
   * İndirimli fiyat; yoksa null.
   * `couponCode` varsa bu, kupon sepette uygulandığında ödenecek fiyattır ("Sepette: …").
   * `couponCode` yoksa doğrudan indirimdir ve liste fiyatı üstü çizili gösterilir.
   */
  salePrice: Money | null
  couponCode?: string
  giftNote?: string
  /** Hediye ürün küçük resimleri (kupon kutusunda) */
  gifts?: ImageAsset[]
  /** Liste kartındaki ek satırlar (ör. "2 ana temizleme başlığı ve 3 aksesuar") */
  contentsNote?: string
  /** Kampanya bitiş bilgisi (ör. "Kampanya 31 Aralık'a kadar geçerlidir…") */
  campaignNote?: string
  images: ImageAsset[]
  specs: ProductSpec[]
  boxContents?: string[]
  rating: number
  reviewCount: number
  stock: number
  featured: boolean
  isNew: boolean
  badges: ProductBadge[]
  /** Renk seçeneği adı (bu ürünün rengi) */
  color: string
  /** Aynı modelin diğer renk/varyantlarının sayısı dahil toplam renk seçeneği */
  colorCount: number
  colors: string[]
  variants?: ProductVariantLink[]
  /** Filtre panelinde kullanılan serbest etiketler (ör. "HEPA filtrasyonu") */
  tags: string[]
  createdAt: ISODateString
}

export interface Category {
  id: string
  name: string
  slug: Slug
  description: string
  image: ImageAsset
  heroImage?: ImageAsset
  parentSlug: Slug | null
  order: number
  /** Kategoriye özel filtre grupları (Tip, Kullanım şekli, …) */
  filterGroups: FilterGroup[]
}

export interface CategoryWithChildren extends Category {
  children: Category[]
}

export interface Brand {
  id: string
  name: string
  slug: Slug
  /** brand: ürün serisi; collection: etiketle oluşturulan koleksiyon (ör. hediye koleksiyonu) */
  kind: 'brand' | 'collection'
  tagline: string
  description: string
  logo: ImageAsset
  heroImage: ImageAsset
  /** kind = collection için ürünleri seçen etiket */
  productTag?: string
}

export interface Campaign {
  id: string
  title: string
  slug: Slug
  subtitle: string
  description: string
  icon: string
  heroImage: ImageAsset
  startsAt: ISODateString
  endsAt: ISODateString
  productIds: string[]
  /** Yüzde indirim (0–100); bilgi amaçlı rozet */
  discountPercent: number
  active: boolean
  bundles: Bundle[]
}

/** "Birlikte al" paketi */
export interface Bundle {
  id: string
  title: string
  note: string
  productIds: string[]
  bundlePrice: Money
}

export type BannerPlacement = 'home-hero' | 'home-featured' | 'home-discover' | 'category-hero' | 'promo-band'

export interface Banner {
  id: string
  placement: BannerPlacement
  title: string
  titleEmphasis?: string
  body?: string
  bullets?: string[]
  ctaLabel: string
  ctaHref: string
  image: ImageAsset
  theme: 'dark' | 'light'
  order: number
}

// ---------- Filtreleme / sorgu ----------

export type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'popular'

export interface FilterGroup {
  key: string
  label: string
  options: FilterGroupOption[]
}

export interface FilterGroupOption {
  value: string
  label: string
  count?: number
}

export interface FilterOptions {
  q?: string
  category?: Slug
  subcategory?: Slug
  brand?: Slug
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  featured?: boolean
  tags?: string[]
  colors?: string[]
  sort?: SortOption
  page?: number
  pageSize?: number
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

// ---------- API zarfı ----------

export interface ApiSuccess<T> {
  ok: true
  data: T
  pagination?: Pagination
  /** Liste uçlarında filtre seçeneği başına ürün sayısı ("grup:değer" → adet) */
  facets?: Record<string, number>
}

export interface ApiError {
  ok: false
  error: {
    code: 'NOT_FOUND' | 'BAD_REQUEST' | 'INTERNAL'
    /** Kullanıcıya gösterilebilir Türkçe mesaj */
    message: string
  }
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

export interface SearchSuggestion {
  type: 'product' | 'category'
  label: string
  href: string
  image?: ImageAsset
  price?: Money
}

export interface SearchResults {
  products: Product[]
  categories: Category[]
}

export interface CampaignDetail {
  campaign: Campaign
  products: Product[]
  /** Kampanyadaki paketlerin ürünleri (id → ürün) */
  bundleProducts: Record<string, Product>
}

export interface CategoryDetail {
  category: Category
  parent: Category | null
  children: Category[]
}

export interface HomeContent {
  hero: Banner[]
  featured: Banner[]
  discover: Banner[]
}

export interface SearchSuggestionsResponse {
  suggestions: SearchSuggestion[]
  popular: { label: string; href: string }[]
}

// ---------- Kullanıcı / sepet / sipariş (Firestore) ----------

export interface User {
  uid: string
  email: string
  displayName: string
  phone?: string
  marketingOptIn: boolean
  createdAt: ISODateString
}

export interface Address {
  id: string
  userId: string
  title: string
  firstName: string
  lastName: string
  phone: string
  city: string
  district: string
  neighbourhood: string
  street: string
  building?: string
  postalCode: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id' | 'userId'>

export interface CartItem {
  productId: string
  code: string
  name: string
  slug: Slug
  image: ImageAsset
  /** Ödenecek birim fiyat (doğrudan indirim veya paket fiyatı uygulanmış) */
  unitPrice: Money
  /** Liste birim fiyatı */
  listPrice: Money
  /** Paket dışı normal birim fiyat (paketten çıkarılınca geri dönülür) */
  regularUnitPrice: Money
  quantity: number
  maxQuantity: number
  contentsNote?: string
  /** Ürünün kupon kodu ve kuponla birim fiyatı */
  couponCode?: string
  couponPrice?: Money
  bundleId?: string
  /** Hediye kampanyası açıklaması ve kullanıcının hediyeyi seçip seçmediği */
  giftNote?: string
  giftAccepted?: boolean
}

export interface CartTotals {
  subtotal: Money
  discount: Money
  shipping: Money
  total: Money
  itemCount: number
}

export interface Cart {
  userId: string
  items: CartItem[]
  /** Sepette uygulanan kupon kodları */
  couponCodes: string[]
  updatedAt: ISODateString
}

export type OrderStatus = 'preparing' | 'shipped' | 'delivered' | 'cancelled'

export type PaymentMethod = 'cash-on-delivery' | 'bank-transfer' | 'card-demo'

export interface Order {
  id: string
  orderNumber: string
  userId: string
  items: CartItem[]
  totals: CartTotals
  couponCodes: string[]
  shippingAddress: AddressInput
  contactEmail: string
  contactPhone: string
  deliveryOption: DeliveryOption
  paymentMethod: PaymentMethod
  status: OrderStatus
  createdAt: ISODateString
}

export type DeliveryOption = 'standard' | 'express'

export interface FavoritesDoc {
  userId: string
  items: FavoriteItem[]
}

export interface FavoriteItem {
  productId: string
  addedAt: ISODateString
}

export interface Review {
  id: string
  productId: string
  userId: string
  userName: string
  title: string
  body: string
  rating: 1 | 2 | 3 | 4 | 5
  city?: string
  verifiedPurchase: boolean
  createdAt: ISODateString
}
