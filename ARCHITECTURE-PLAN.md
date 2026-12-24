# ARCHITECTURE-PLAN.md — Mimari ve Geliştirme Planı

## 1. Genel yapı

```
dysnklon-store/                 ← monorepo kökü (npm workspaces)
├─ app/                        ← Nuxt 3 (Vue 3, TS strict, Pinia, SSR/SSG/CSR)
│  ├─ components/{atoms,molecules,organisms}/
│  ├─ layouts/{default,auth,checkout,account,minimal}.vue
│  ├─ pages/ … (PAGE-INVENTORY.md'deki route'lar)
│  ├─ stores/{auth,cart,favorites,catalog,ui,orders,addresses}.ts
│  ├─ composables/{useAuth,useCart,useProducts,useDebounce,useFormValidation,useToast,useApi,useFocusTrap,useScrollLock}.ts
│  ├─ middleware/{auth,guest,cart-not-empty}.ts
│  ├─ plugins/{firebase.client.ts,auth-listener.client.ts}
│  ├─ utils/{format.ts,slug.ts,order-number.ts}
│  ├─ assets/css/{tokens.css,base.css}  ← REFERENCE-ANALYSIS renk/tipografi token'ları
│  ├─ public/images/…            ← lisanslı / özgün görseller
│  └─ nuxt.config.ts
├─ server-api/                 ← Express.js (TypeScript, ayrı süreç, :4000)
│  ├─ data/{products,categories,brands,campaigns,banners,popular-searches}.json
│  ├─ routes/{products,categories,brands,campaigns,banners,search}.ts
│  ├─ middleware/{error-handler,validate-query,cors}.ts
│  ├─ lib/{query.ts}          ← arama/filtre/sıralama/sayfalama
│  └─ index.ts
├─ shared/types/               ← Nuxt ve Express'in ortak kullandığı tipler
│  └─ index.ts  (Product, Category, Brand, CartItem, Order, User, Address, Review, Campaign, Banner, ApiResponse<T>, Pagination, FilterOptions, SortOption, OrderStatus …)
├─ firebase/{firestore.rules, firestore.indexes.json, firebase.json}
├─ AGENTS.md · AI-LOG.md · README.md · .env.example
└─ docs (REFERENCE-ANALYSIS, PAGE/COMPONENT/INTERACTION-INVENTORY, bu dosya)
```

**Neden `shared/types`:** Ödevdeki `types/` klasörü gereksinimi Nuxt tarafında `app/types/index.ts` → `export * from '../../shared/types'` ile karşılanır; API yanıtları iki tarafta aynı tiplerle tanımlanır.

## 2. Veri akışı

```
Tarayıcı ──(SSR fetch / $fetch)──▶ Nuxt sunucusu ──▶ Express API (:4000) ──▶ JSON dosyaları
   │                                   (runtimeConfig.public.apiBase)
   └──(client SDK)──▶ Firebase Auth + Firestore (users, carts, orders, favorites, addresses, reviews)
```

- **Katalog verisi** (ürün, kategori, marka, kampanya, banner, arama) → Express.
- **Kullanıcıya özel veri** → Firestore, güvenlik kurallarıyla `request.auth.uid == userId`.
- **Misafir sepeti** → Pinia + `localStorage`; giriş yapılınca Firestore `carts/{uid}` ile birleştirilir.
- **Sipariş oluşturma** → Firestore `orders` (kurallar: yalnızca sahibi oluşturabilir/okuyabilir; `status` alanını istemci yalnızca `"preparing"` olarak yazabilir; toplamlar `items` ile tutarlılık için kural içinde sınırlandırılır).

## 3. Render stratejisi (`routeRules`)

| Route | Kural |
|---|---|
| `/`, `/category/**`, `/products`, `/product/**`, `/search`, `/campaigns`, `/campaign/**`, `/brand/**` | `ssr: true` (varsayılan SSR, `swr` önbellek 60s) |
| `/about`, `/faq`, `/contact`, `/privacy`, `/returns`, `/warranty`, `/support` | `prerender: true` (SSG) |
| `/cart/**`, `/checkout/**`, `/account/**`, `/login`, `/register`, `/forgot-password`, `/order-tracking` | `ssr: false` (CSR) |

Hydration güvenliği: kullanıcıya özel UI (sepet rozeti, hesap adı) `<ClientOnly>` içinde veya `onMounted` sonrası; tarih/sayı biçimleri sabit `tr-TR` locale ile.

## 4. Görsel sadakat stratejisi

1. `assets/css/tokens.css`: REFERENCE-ANALYSIS §2–§5 token'ları (CSS custom properties). Tailwind kullanılmayacak; scoped CSS + token'lar (referans ölçülerine birebir yaklaşmak daha kolay).
2. Her sayfa tamamlanınca aynı genişlikte (1440 / 1024 / 768 / 390) referans ve proje ekran görüntüleri yan yana alınacak; fark listesi AI-LOG'a işlenecek.
3. Breakpoint'ler: `≥1440`, `1024–1439`, `768–1023`, `<768`, `<390`.

## 5. Kalite kapıları (her aşama sonunda)

- `nuxi typecheck` (strict, `noImplicitAny`, ESLint `@typescript-eslint/no-explicit-any: error`)
- `vitest` birim testleri (store'lar, composable'lar, API query katmanı) + `supertest` ile Express endpoint testleri
- `nuxi build` başarılı
- Playwright duman testi: ana akış (ana sayfa → kategori → PDP → sepet → ödeme simülasyonu)

## 6. Aşama planı

| Aşama | Çıktı | Bu turda |
|---|---|---|
| 1 | Referans analizi + 4 envanter + bu plan | ✅ tamamlandı |
| 2 | Monorepo, Nuxt + Express iskeleti, TS strict, ESLint, tokens.css, AGENTS.md, .env.example, boş klasör yapısı | sıradaki |
| 3 | Atomlar, moleküller, Header + MegaMenu + MobileMenu + Footer | |
| 4 | Ana sayfa (referansla yan yana karşılaştırma) | |
| 5 | Kategori hub, listeleme + filtre, PDP | |
| 6 | Arama katmanı, modal/drawer/toast sistemi | |
| 7 | Express API + 100 ürün / 10 kategori / 8 marka JSON | (Aşama 3–5 sahte veriyle değil, erken bir API taslağıyla ilerleyecek) |
| 8 | Firebase Auth + Firestore + kurallar | Kullanıcının Firebase projesi gerekli |
| 9 | Pinia store'lar, sepet, favoriler, sipariş | |
| 10 | Hesap sayfaları, statik sayfalar | |
| 11 | Responsive, SEO (useSeoMeta, sitemap), performans | |
| 12 | Test, hata düzeltme, README / AI-LOG | |

## 7. Açık noktalar (kullanıcı kararı)

- **Firebase projesi:** Aşama 8'de gerçek bir Firebase projesinin web yapılandırma değerleri `.env`'e girilmeli. Ben anahtar oluşturamam/hesap açamam; o zamana kadar Firebase Emulator Suite ile geliştirme yapılabilir.
- **Paket yöneticisi:** npm varsayıldı.

## 8. Katalog slug kararları (Aşama 3'te navigasyonla sabitlendi)

Üst kategoriler (6): `supurge`, `sac-bakimi`, `agiz-bakimi`, `hava-kalitesi`, `aydinlatma`, `aksesuar`.
Alt kategoriler: `supurge/{kablosuz-supurge, islak-kuru-supurge, robot-supurge, islak-zemin-temizleyici, kablolu-supurge, el-supurgesi}`, `sac-bakimi/{sac-kurutma, sac-sekillendirme, sac-duzlestirici, sac-bakim-urunleri}`, `agiz-bakimi/{agiz-dusu, yedek-baslik}`, `hava-kalitesi/{hava-temizleyici, isitici-hava-temizleyici, nemlendirici, tasinabilir-fan}`, `aydinlatma/{masa-lambasi, ayakli-lamba}`, `aksesuar/{supurge-aksesuarlari, sac-bakim-aksesuarlari, filtreler}`.
Kampanyalar: `supurge-firsatlari`, `sac-bakimi-firsatlari`, `hava-kalitesi-firsatlari`, `birlikte-al`. Marka/koleksiyon: `cyclon`, `hediye-koleksiyonu` (+6 marka Aşama 7'de).
Aşama 7'deki JSON verileri bu slug'larla birebir uyumlu olmalı.
