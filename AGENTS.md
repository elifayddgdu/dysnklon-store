# AGENTS.md — Proje Kuralları

Bu dosya projede çalışan her geliştirici ve yapay zekâ aracı için bağlayıcıdır. Kod yazmadan önce okuyun; çelişki olursa bu dosya kazanır.

## 1. Teknoloji kuralları

| Alan | Zorunlu | Yasak |
|---|---|---|
| Ön yüz | Nuxt 3 (3.21.x), Vue 3, `<script setup lang="ts">` | Options API, Nuxt 4'e geçiş, başka UI framework'ü (Vuetify, Tailwind vb.) |
| Durum | Pinia (`@pinia/nuxt`) | Vuex, global reaktif nesneler |
| Yönlendirme | Nuxt file-based routing (Vue Router) | Elle `createRouter` |
| Render | `nuxt.config.ts > routeRules` (SSR / SSG / CSR) | Sayfa içinde `definePageMeta({ ssr })` ile kural dağıtmak |
| API | `server-api/` Express 5 + TypeScript, JSON dosyaları | json-server, Nuxt `server/api` ile katalog API'si |
| Kimlik / kullanıcı verisi | Firebase Auth + Cloud Firestore (modüler SDK v12) | Firebase compat SDK, Realtime Database |
| Test | Vitest (+ supertest API için) | Jest |
| Font | `@fontsource/jost` (OFL) | Referans sitenin lisanslı fontu |

## 2. Mimari kurallar

- Monorepo: `app/` (Nuxt), `server-api/` (Express), `shared/types/` (ortak tipler).
- **Katalog verisi** (ürün, kategori, marka, kampanya, banner, arama) yalnızca Express API'den gelir.
- **Kullanıcıya özel veri** (sepet, sipariş, favori, adres, yorum, profil) yalnızca Firestore'dadır.
- API çağrıları yalnızca `composables/useApi.ts` üzerinden yapılır; bileşen içinde çıplak `$fetch('http://...')` yazılmaz.
- SSR sırasında tarayıcıya özgü API (`window`, `localStorage`, Firebase Auth) kullanılmaz; bunlar `*.client.ts` plugin'lerinde, `onMounted` içinde veya `<ClientOnly>` altında çalışır.
- Tarih/sayı biçimlendirme `utils/format.ts` ile ve sabit `tr-TR` + `Europe/Istanbul` ile yapılır (hydration uyumsuzluğu önlemi).

## 3. Atomic Design

```
components/atoms/      Base* önekli, yalnızca props/emit/slot; store, composable, API YOK
components/molecules/  atomları birleştirir; yalnızca UI composable'ları (useDebounce vb.)
components/organisms/  store ve composable kullanabilir; bölüm/özellik düzeyi
layouts/               organizmaları yerleştirir (default, auth, checkout, account, minimal)
pages/                 veri yükler (useAsyncData), layout seçer, organizmaları besler
```

- Bir seviye yalnızca **kendinden alttaki** seviyeleri kullanır (atom → molekül → organizma → layout → sayfa).
- Bileşenler `pathPrefix: false` ile kaydedilir; adlar proje genelinde benzersiz olmalı.
- Görsel değerler (renk, boşluk, font) yalnızca `assets/css/tokens.css` değişkenleriyle verilir; bileşende sabit hex/px renk yazılmaz (ölçüler için token yoksa önce token eklenir).
- Stil: `<style scoped>` + BEM benzeri sınıf adları (`product-card__title`).

## 4. TypeScript standartları

- `strict: true`, `noImplicitAny`, `noImplicitOverride`, `noFallthroughCasesInSwitch` açık.
- **`any` yasak** (ESLint `@typescript-eslint/no-explicit-any: error`). Bilinmeyen veri `unknown` + tip daraltma.
- Ortak tipler `shared/types/index.ts`'te; Nuxt'ta `~/types` veya `@shared/types` ile içe aktarılır. Aynı tipi ikinci kez tanımlamak yasak.
- `defineProps<T>()` / `defineEmits<T>()` tip parametresiyle yazılır.
- Fonksiyonların dönüş tipi dışa aktarılan API'lerde açıkça yazılır.
- Non-null assertion (`!`) yalnızca yorumla gerekçelendirilerek kullanılır.

## 5. Vue Composition API

- Yalnızca `<script setup lang="ts">`.
- Tekrarlanan mantık `composables/useXxx.ts`'e taşınır; composable'lar `use` ile başlar ve reaktif değer/fonksiyon döner.
- `watch` yerine mümkünse `computed`. Yan etkiler `onMounted`/`onBeforeUnmount` içinde temizlenir.
- `v-html` yasak (XSS).

## 6. Store kullanımı (Pinia)

- Setup-store sözdizimi: `defineStore('cart', () => { ... })`.
- Store'lar: `auth`, `cart`, `favorites`, `catalog`, `ui` (+ `orders`, `addresses`). Dosya adı `stores/<ad>.ts`, kimlik `'<ad>'`.
- Store dışından state doğrudan değiştirilmez; action çağrılır.
- Firestore yazma işlemleri store action'larında yapılır ve önce `auth.user` kontrol edilir.
- Sepet toplamları her zaman getter (computed) ile hesaplanır; saklanmaz.

## 7. API kullanımı

- Temel adres: `runtimeConfig.public.apiBase` (istemci) / `runtimeConfig.apiBaseServer` (SSR).
- Her yanıt `ApiResponse<T>` zarfındadır: `{ ok: true, data, pagination? }` veya `{ ok: false, error: { code, message } }`.
- Hata mesajları **Türkçe** ve kullanıcıya gösterilebilir olmalı.
- Liste endpoint'leri `q`, `category`, `brand`, `minPrice`, `maxPrice`, `inStock`, `tags`, `sort`, `page`, `pageSize` parametrelerini destekler; geçersiz parametre 400 döner.
- Her endpoint için `server-api/test/` altında supertest testi yazılır.

## 8. Güvenlik

- Firebase yapılandırması ve tüm gizli değerler **yalnızca `.env`**'de; kaynak koda yazılmaz. `.env` git'e girmez, `.env.example` güncel tutulur.
- Firestore kuralları: her koleksiyonda `request.auth.uid == resource.data.userId` (veya belge kimliği = uid). Varsayılan `deny`.
- Yetki **iki katmanda** kontrol edilir: route middleware (arayüz) + Firestore kuralları (veri).
- **Gerçek ödeme yok.** Kart numarası, CVV, son kullanma tarihi alanı oluşturulmaz, istenmez, saklanmaz. Ödeme simülasyondur.
- Kullanıcı girdisi formlarda `useFormValidation` ile doğrulanır; API'de sorgu parametreleri doğrulanır.
- Referans sitenin logosu, fotoğrafları, ürün adları ve metinleri kullanılmaz (bkz. REFERENCE-ANALYSIS.md §0). Görsellerin lisans bilgisi `ImageAsset.credit` alanında tutulur.

## 9. Dosya isimlendirme

| Tür | Kural | Örnek |
|---|---|---|
| Atom | `Base` + PascalCase | `components/atoms/BaseButton.vue` |
| Molekül / organizma | PascalCase | `ProductCard.vue`, `AppHeader.vue` |
| Sayfa | kebab-case, dinamik `[param]` | `pages/product/[id].vue` |
| Layout | kebab-case | `layouts/checkout.vue` |
| Store | camelCase | `stores/cart.ts` → `useCartStore` |
| Composable | `use` + PascalCase | `composables/useCart.ts` |
| Middleware | kebab-case | `middleware/cart-not-empty.ts` |
| Express route | kebab-case | `server-api/src/routes/products.ts` |
| Test | `*.test.ts` | `tests/unit/format.test.ts` |

## 10. Her aşama sonunda

1. `npm run typecheck` · `npm run lint` · `npm test` · `npm run build` hatasız.
2. Yapılan iş AI-LOG.md'ye (gerçekleşenler, değerlendirme, manuel düzeltmeler) işlenir.
3. Görsel sayfalarda referansla aynı genişlikte yan yana karşılaştırma yapılır.
