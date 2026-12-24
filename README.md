# DYSNKLON — E-Ticaret Arayüz Projesi

Web Programlama dönem projesi. dyson.com.tr'nin **yerleşimi, menü yapısı, kartları, modalları ve etkileşimleri** referans alınarak yapılmış bir mağaza vitrini.

Projede **Dyson'ın logosu, fotoğrafları, metinleri veya marka varlıkları kullanılmamıştır.** Marka kurgusaldır (DYSNKLON). Ürün ve banner görselleri bir script ile üretilmiş özgün SVG çizimleridir. Yazı tipi açık lisanslı Jost'tur (SIL OFL). **Ödeme simüle edilir:** gerçek bir banka ya da ödeme sağlayıcısı bağlı değildir ve kart bilgisi istenmez, saklanmaz.

---

## 1. Teknolojiler

| Katman | Teknoloji |
|---|---|
| Ön yüz | Nuxt 3.21, Vue 3.5 (Composition API, `<script setup>`), TypeScript 5.9 (strict) |
| Durum yönetimi | Pinia 3 (`@pinia/nuxt` 0.11) |
| Kimlik ve kullanıcı verisi | Firebase Auth + Cloud Firestore (modüler SDK 12). Yapılandırma yoksa yerel demo modu |
| Katalog API'si | Express 5 + TypeScript (ayrı servis, `server-api/`), yerel JSON verisi |
| Test | Vitest + @vue/test-utils (birim), supertest (API), Playwright (uçtan uca) |
| Kalite | ESLint 9 (`@nuxt/eslint`, typescript-eslint), `vue-tsc` / `nuxt typecheck` |

## 2. Kurulum

Gerekenler: Node.js 22 veya üzeri (LTS önerilir), npm 10 veya üzeri.

```bash
npm install            # kökte; workspaces (app + server-api) birlikte kurulur
cp .env.example .env   # değerleri gerekirse düzenleyin
```

## 3. Çalıştırma

```bash
npm run dev        # API (:4000) ve Nuxt (:3000) birlikte
# veya ayrı ayrı:
npm run dev:api    # Express API → http://localhost:4000/api
npm run dev:app    # Nuxt        → http://localhost:3000
```

Üretim derlemesi:

```bash
npm run build                                   # server-api/dist + app/.output
npm run start --workspace server-api            # API
node app/.output/server/index.mjs               # Nuxt sunucusu (PORT=3000)
```

Kalite kontrolleri:

```bash
npm run typecheck
npm run lint
npm test                       # API (18) + uygulama (31) birim testleri
npm run test:e2e -w app        # 18 Playwright senaryosu (API ve uygulama çalışıyor olmalı; sistemdeki Chrome kullanılır)
```

Katalog verisini ve SVG görselleri yeniden üretmek için: `npx tsx scripts/generate-catalog.ts`

## 4. Firebase kurulumu

Firebase değişkenleri `.env`'de boşsa uygulama **yerel demo modunda** çalışır: hesaplar, sepet, adresler, favoriler ve siparişler tarayıcının localStorage'ında tutulur (şifreler SHA-256 ile özetlenir). Giriş ekranında bu durum bir bilgi kutusuyla belirtilir. Google ile giriş yalnızca Firebase modunda çalışır.

Firebase ile çalıştırmak için:

1. Firebase Console'da proje oluşturun, bir **Web uygulaması** ekleyin.
2. Authentication → **E-posta/Şifre** (isteğe bağlı **Google**) sağlayıcılarını açın.
3. Firestore Database oluşturun.
4. Web uygulaması ayarlarındaki değerleri `.env` dosyasındaki `NUXT_PUBLIC_FIREBASE_*` alanlarına yazın. Anahtarlar kaynak koda yazılmaz.
5. Kuralları ve indeksleri yükleyin:
   ```bash
   cp .firebaserc.example .firebaserc   # proje id'nizi yazın
   npx firebase-tools login
   npx firebase-tools deploy --only "firestore:rules,firestore:indexes"   # PowerShell için tırnak gerekli
   ```
6. İsteğe bağlı emulator: `npx firebase-tools emulators:start` ve `.env`'de `NUXT_PUBLIC_USE_FIREBASE_EMULATORS=true`.

Firestore koleksiyonları: `users`, `carts`, `favorites`, `addresses`, `orders`, `reviews`. `firebase/firestore.rules` her kullanıcının yalnızca kendi verisini okuyup yazmasına izin verir. Siparişler oluşturulduktan sonra istemciden değiştirilemez veya silinemez. Yorumlar herkese açık okunur, yalnızca sahibi tarafından oluşturulur.

## 5. API

Temel adres: `http://localhost:4000/api`. Tüm yanıtlar `{ data, pagination?, facets? }` ya da `{ error: { status, message } }` biçimindedir. Hata mesajları Türkçedir.

| Uç nokta | Açıklama |
|---|---|
| `GET /health` | Sağlık kontrolü |
| `GET /products` | Listeleme: `q`, `category`, `subcategory`, `brand`, `minPrice`, `maxPrice`, `inStock`, `featured`, `tags`, `colors`, `ids`, `sort` (`newest`, `price-asc`, `price-desc`, `rating`, `popular`), `page`, `pageSize` (en çok 48). Facet sayılarını döndürür |
| `GET /products/featured` | Öne çıkan ürünler (`limit`) |
| `GET /products/recommended` | Benzer ürünler (`productId`, `limit`) |
| `GET /products/:id` | Ürün detayı |
| `GET /products/:id/reviews` | Ürün yorumları (sayfalı) |
| `GET /categories` | Kategori ağacı |
| `GET /categories/:slug` | Kategori + alt kategoriler + filtre grupları |
| `GET /brands` | Markalar ve koleksiyonlar |
| `GET /brands/:slug` | Marka detayı |
| `GET /campaigns` | Kampanyalar |
| `GET /campaigns/:slug` | Kampanya detayı + paketler |
| `GET /banners` | Bannerlar (`placement`) |
| `GET /search` | Arama sonuçları (ürün + kategori) |
| `GET /search/suggestions` | Canlı arama önerileri |

Veri: 290 ürün, 28 kategori (6 ana + 22 alt), 9 marka/koleksiyon, 5 kampanya, 4 paket, 8 banner, 283 yorum. Görseller: özgün ürün ve banner SVG’leri (`app/public/images/`).

## 6. Klasör yapısı

```
dysnklon-store/
├─ app/                      Nuxt uygulaması
│  ├─ assets/css/            tokens.css (tasarım değişkenleri), base.css
│  ├─ components/
│  │  ├─ atoms/              20 bileşen
│  │  ├─ molecules/          23 bileşen
│  │  └─ organisms/          44 bileşen
│  ├─ composables/           11 composable
│  ├─ layouts/               default, minimal, checkout, auth, account
│  ├─ middleware/            auth, guest, cart-not-empty
│  ├─ pages/                 31 sayfa dosyası
│  ├─ plugins/               backend.client, auth.client
│  ├─ public/                images/, robots.txt
│  ├─ server/routes/         sitemap.xml
│  ├─ services/backend/      firebase.ts, local.ts (ortak arayüz: types.ts)
│  ├─ stores/                ui, auth, cart, favorites, addresses, orders, catalog
│  ├─ tests/                 unit/, e2e/
│  ├─ types/                 paylaşılan tiplerin yeniden dışa aktarımı + UI tipleri
│  └─ utils/                 biçimlendirme, ikonlar, navigasyon, sepet, iller
├─ server-api/               Express API (src/routes, src/lib, src/data, test/)
├─ shared/types/             Ön yüz ve API'nin ortak tipleri
├─ firebase/                 firestore.rules, firestore.indexes.json
├─ scripts/                  generate-catalog.ts
└─ *.md                      belgeler
```

## 7. Sayfalar ve render stratejisi

Render modu `app/nuxt.config.ts` içindeki `routeRules` ile belirlenir.

| Sayfa | Yol | Mod |
|---|---|---|
| Ana sayfa | `/` | SSR |
| Tüm ürünler | `/products` | SSR |
| Kategori hub'ı | `/category/[slug]` | SSR |
| Alt kategori listeleme | `/category/[slug]/[sub]` | SSR |
| Ürün detayı | `/product/[id]` | SSR |
| Arama sonuçları | `/search` | SSR |
| Kampanyalar | `/campaigns` | SSR |
| Kampanya detayı | `/campaign/[slug]` | SSR |
| Marka / koleksiyon | `/brand/[slug]` | SSR |
| Hakkımızda, SSS, İletişim, Gizlilik, İade, Garanti, Destek | `/about`, `/faq`, `/contact`, `/privacy`, `/returns`, `/warranty`, `/support` | SSG (build sırasında üretilir) |
| Sepet | `/cart` | CSR |
| Hediye seçimi ara sayfası | `/cart/configure/[id]` | CSR |
| Ödeme (3 adım) | `/checkout` | CSR · `auth` + `cart-not-empty` |
| Sipariş onayı | `/checkout/success/[orderNo]` | CSR · `auth` |
| Giriş, Kayıt, Şifremi unuttum | `/login`, `/register`, `/forgot-password` | CSR · `guest` |
| Hesabım, Profil, Siparişler, Sipariş detayı, Adresler, Favoriler | `/account/**` | CSR · `auth` |
| Sipariş takibi | `/order-tracking` | CSR |
| Bileşen kataloğu | `/styleguide` | SSR (geliştirme amaçlı) |

Neden böyle: katalog sayfaları arama motorları ve ilk açılış hızı için sunucuda üretilir. İçeriği değişmeyen kurumsal sayfalar statik üretilir. Kullanıcıya özel sayfalar (sepet, ödeme, hesap) yalnızca tarayıcıda çalışır, çünkü Firebase oturumu tarayıcıda tutulur.

Dinamik rotalar: `category/[slug]`, `category/[slug]/[sub]` (iç içe), `product/[id]`, `campaign/[slug]`, `brand/[slug]`, `cart/configure/[id]`, `checkout/success/[orderNo]`, `account/orders/[id]`.

## 8. Atomic Design

- **Atomlar (20):** BaseButton, BaseInput, BaseIcon, BaseBadge, BasePrice, BaseRating, BaseCheckbox, BaseRadio, BaseSwitch, BaseLabel, BaseDivider, BaseSpinner, BaseTooltip, BaseAvatar, BaseSkeleton, BaseTag, BaseSelect, BaseLogo, BaseImage, BaseRichText
- **Moleküller (23):** SearchBar, ProductPrice, ProductRating, QuantitySelector, FormField, Breadcrumb, CartItem, NavigationItem, FilterOption, AddressCard, NewsletterForm, Pagination, UspItem, CategoryTile, CouponBox, AccordionItem, ReviewCard, ContactChannel, StepHeader, StateView, FavoriteButton, PromoCard, CampaignSubnav
- **Organizmalar (44):** başlıcaları AppHeader, MegaMenu, MobileMenu, AppFooter, SearchOverlay, MiniCart, LoginModal, AddressModal, QuickViewModal, ImageZoomModal, ConfirmDialog, ToastContainer, ProductCard (3 varyant), ProductGallery, ProductBuyBox, StickyAddToCart, BundleOffer, ReviewsSection, HeroCarousel, FilterSidebar, ListingToolbar, ProductListing, CheckoutSummary, AccountSidebar
- **Şablonlar / Layout'lar (5):** default, minimal, checkout, auth, account
- **Sayfalar:** yukarıdaki tablo

Bileşenlerin tamamı `/styleguide` sayfasında görülebilir.

Modallar ve çekmeceler (11): mini sepet, mobil menü, filtre paneli (mobil), giriş modali, adres ekle/düzenle modali, hızlı bakış, arama penceresi, görsel yakınlaştırma, toast bildirimleri, onay diyaloğu, USP bilgi diyaloğu. Hepsi ESC ve dışarı tıklama ile kapanır, açıkken odağı içinde tutar, kapanınca odağı açan öğeye geri verir.

## 9. Belgeler

| Dosya | İçerik |
|---|---|
| `REFERENCE-ANALYSIS.md` | Referans sitenin incelenmesi: renkler, tipografi, ölçüler, davranışlar, erişilemeyen alanlar |
| `PAGE-INVENTORY.md`, `COMPONENT-INVENTORY.md`, `INTERACTION-INVENTORY.md` | Referanstaki sayfalar, bileşenler ve etkileşimler |
| `ARCHITECTURE-PLAN.md` | Mimari ve aşama planı |
| `AGENTS.md` | Geliştirme kuralları |
| `AI-LOG.md` | Yapay zekâ kullanım kaydı (14 kayıt) |

## 10. Bilinen eksikler ve sınırlar

- **Firebase canlı test edilmedi.** Geliştirme ortamında Firebase emulator'ü indirilemedi. Firebase servis kodu ve `firestore.rules` tip ve lint kontrollerinden geçti, ancak gerçek bir projede veya emulator'de çalıştırılmadı. Tüm testler yerel demo modunda yapıldı. Teslimden önce gerçek bir Firebase projesiyle denenmesi önerilir.
- **Referansta gözlenemeyen alanlar:** dyson.com.tr giriş sayfası 403 döndü; ödeme adım 2 ve sonrası, hesap sayfaları, mini sepet ve favoriler referansta görülemedi. Bu alanlar referanstaki görsel dille özgün olarak tasarlandı (ayrıntı `REFERENCE-ANALYSIS.md`).
- **Mobil ölçüler:** İnceleme aracı 500px altına inemediği için 390/360px düzeni referanstaki 500px görünümünden türetildi. Uygulamanın 10 sayfası 360px genişlikte Playwright ile yatay taşma ve konsol hatası açısından kontrol edildi; ikisi de görülmedi.
- Referanstaki ürün **karşılaştırma** özelliği uygulanmadı.
- Görseller fotoğraf değil, düz renkli SVG çizimlerdir.
- Sipariş durumu (hazırlanıyor → kargoda → teslim edildi) gerçek bir lojistik sistemi olmadığı için sipariş tarihine göre simüle edilir.
- `/sitemap.xml` ürün listesini API'den okur; API kapalıysa yalnızca statik sayfaları listeler.
