# AI-LOG.md — Yapay Zekâ Destekli Geliştirme Kaydı

Yalnızca **gerçekten yapılmış** işler kaydedilir. Her kayıt: araç · prompt · çıktı · değerlendirme · manuel düzeltmeler.

---

## #1 — Referans sitenin incelenmesi (Aşama 1)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), bulut tarayıcı aracı (Chromium)
- **Prompt (özet):** Proje şartnamesi metni (bölüm 1–25) verildi: "dyson.com.tr'yi ayrıntılı incele, erişilemeyen alanlar hakkında tahmin yürütme; REFERENCE-ANALYSIS.md, PAGE-INVENTORY.md, COMPONENT-INVENTORY.md, INTERACTION-INVENTORY.md oluştur; ilk aşamada kod yazma."
- **Çıktı:** Ana sayfa, mega menü, kategori hub'ı, ürün listeleme + filtre, ürün detayı, hediye seçimi ara sayfası, sepet, ödeme adım 1, arama katmanı ve sonuç sayfası, kampanya sayfası, SSS ve 500px mobil menü incelendi. 4 envanter dosyası + ARCHITECTURE-PLAN.md üretildi.
- **Değerlendirme:** Yerleşim, renk rolleri ve etkileşimler belgelendi. Ölçüler ekran görüntüsünden okunduğu için yaklaşıktır. Tarayıcı aracı 500px altına inemediği için 390/360px davranışı doğrudan gözlenemedi.
- **Manuel düzeltmeler / kararlar:** Giriş sayfası 403 döndüğü için hesap alanları "referansta yok" olarak işaretlendi. Marka varlıkları yerine kurgusal **DYSNKLON** markası ve açık lisanslı Jost fontu seçildi. COMPONENT-INVENTORY'de molekül/organizma sayı başlıkları liste uzunluğuyla eşleşmiyordu, düzeltildi.

## #2 — Monorepo ve paket kurulumu (Aşama 2)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), terminal (npm)
- **Prompt (özet):** "devam et" → ARCHITECTURE-PLAN.md Aşama 2: Nuxt + Express iskeleti, TS strict, ESLint, token'lar, AGENTS.md, .env.example.
- **Çıktı:** npm workspaces kökü; `app/` (nuxt 3.21.11, pinia 3, @pinia/nuxt 0.11.3, firebase 12, @nuxt/eslint, vitest 3), `server-api/` (express 5, cors, tsx, typescript-eslint, vitest, supertest).
- **Değerlendirme:** Paketlerin en yeni sürümleri kontrol edildi; `@pinia/nuxt` 1.x Nuxt 4 kit'ine bağımlı çıktığı için Nuxt 3 uyumlu 0.11.3'e, TypeScript 7 yerine vue-tsc ile sorunsuz çalışan 5.9.3'e sabitlendi.
- **Manuel düzeltmeler:** Yanlışlıkla silinen `app/node_modules` kökten `npm install` ile yeniden oluşturuldu.

## #3 — Nuxt yapılandırması ve render stratejisi (Aşama 2)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5)
- **Prompt (özet):** "routeRules ile SSR/SSG/CSR tanımla, TypeScript strict, Atomic Design klasörleri."
- **Çıktı:** `nuxt.config.ts` (routeRules, runtimeConfig, `@shared` alias, `pathPrefix: false` bileşen klasörleri, Jost fontu), `tokens.css`, `base.css`, `error.vue`, 7 SSG sayfa iskeleti.
- **Değerlendirme:** İlk denemede katalog rotalarına `swr: 60` verildi; `nuxt typecheck` bunu Nuxt 3 route rule tipinde reddetti (TS2559).
- **Manuel düzeltmeler:** `swr` kaldırılıp açık `ssr: true` kuralı kullanıldı. `nuxt typecheck` için eksik olan `app/tsconfig.json` eklendi.

## #4 — Express API iskeleti ve doğrulama (Aşama 2)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), terminal
- **Prompt (özet):** "Express'i ayrı API olarak kur, yanıtları TypeScript tipleriyle tanımla."
- **Çıktı:** `createApp()` fabrikası, `/api/health`, Türkçe `ApiError` zarfı dönen 404 ve hata middleware'leri, `HttpError` yardımcıları, 2 supertest testi; `shared/types` (36 dışa aktarılan tip/arayüz).
- **Değerlendirme:** typecheck, lint, test ve build geçti. Çalışan sunucularda curl ile doğrulandı: `/` SSR HTML içeriyor, `/faq` build sırasında `index.html` olarak üretilmiş, `/account` istemci kabuğu dönüyor, bilinmeyen sayfa 404. ESLint'in `any` kuralının hata verdiği deneme dosyasıyla doğrulandı.
- **Manuel düzeltmeler:** Nuxt `.env`'i `app/` altında aradığı için script'lere `--dotenv ../.env`, API'ye `--env-file-if-exists=../.env` eklendi ve kökteki `.env`'in okunduğu doğrulandı.

## #5 — Atom ve molekül bileşenleri (Aşama 3)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5)
- **Prompt (özet):** "devam et" → Aşama 3: Atomic Design bileşenleri, header, mega menü, footer.
- **Çıktı:** 19 atom (BaseButton, BaseInput, BaseIcon + 38 özgün çizgi ikon, BaseBadge, BasePrice, BaseRating, BaseCheckbox, BaseRadio, BaseSwitch, BaseLabel, BaseDivider, BaseSpinner, BaseTooltip, BaseAvatar, BaseSkeleton, BaseTag, BaseSelect, BaseLogo, BaseImage) ve 19 molekül (SearchBar, ProductPrice, ProductRating, QuantitySelector, FormField, Breadcrumb, CartItem, NavigationItem, FilterOption, AddressCard, NewsletterForm, Pagination, UspItem, CategoryTile, CouponBox, AccordionItem, ReviewCard, ContactChannel, StepHeader).
- **Değerlendirme:** `BaseSelect` içinde `<script setup>`'tan tip dışa aktarımı yapılmıştı; tip `types/ui.ts`'e taşındı. Tüm bileşenler token'larla stillendi, `any` yok.
- **Manuel düzeltmeler:** Referans footer'ı incelendikten sonra `ContactChannel` daire ikonlu dikey düzenden, referanstaki gibi "büyük ikon + yanında etiket" düzenine çevrildi.

## #6 — Header, mega menü, mobil menü, footer (Aşama 3)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), bulut tarayıcı (referans footer görüntüsü), yerel Chrome + Playwright (ekran görüntüsü)
- **Prompt (özet):** Aynı aşama; referanstaki 2 satırlı header, hover ile açılan koyu gri mega menü, tam ekran siyah mobil menü ve 4 kolonlu footer.
- **Çıktı:** 8 organizma (AppHeader, MegaMenu, MobileMenu, AppFooter, FooterMinimal, CheckoutHeader, UspStrip, ContactBand), `ui` Pinia store'u, `useScrollLock` ve `useFocusTrap` composable'ları, `default` / `minimal` / `checkout` layout'ları, `utils/navigation.ts`, `/styleguide` bileşen kataloğu.
- **Değerlendirme:** 1440px ilk görüntüde ana menü taşıyordu ("Destek" arama kutusunun altında kalıyordu). Sebebi referansta bulunmayan hesap ikonunun ana satıra eklenmesiydi. Mega menü bağlantı aralığı referanstan ~4px fazlaydı.
- **Manuel düzeltmeler:** Hesap linki üst yardımcı şeride ("Hesabım") taşındı; ana satır referansla aynı öğe dizilimine döndü. Mega menü aralığı 9px → 5px. Logodaki "v" küçük harf yüksekliğine indirildi. Playwright ile klavye testi yapıldı: Enter ile alt menü açılıyor, ESC kapatıp odağı geri veriyor, dışarı tıklama kapatıyor, mobil menü scroll kilidi ve odak dönüşü çalışıyor.

## #7 — Bileşen testleri (Aşama 3)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), Vitest + @vue/test-utils
- **Çıktı:** 17 yeni test (BaseButton, BasePrice, BaseRating, BaseAvatar, QuantitySelector, Pagination, FilterOption, Breadcrumb, ui store); Nuxt otomatik içe aktarımları için `tests/setup.ts`.
- **Değerlendirme:** FilterOption testinde ikinci olay beklentisi yanlıştı (ebeveyn prop'u güncellemeyince yerel durum önceki seçimin üstüne yazılıyor).
- **Manuel düzeltmeler:** Test, gerçek `v-model` kullanımını taklit edecek şekilde `onUpdate:modelValue` + `setProps` ile yeniden yazıldı. Toplam 21 test geçiyor.

## #8 — Katalog verisi ve özgün görsel üretici (Aşama 4)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), terminal (tsx)
- **Prompt (özet):** "tüm aşamaları bitir" → en az 100 ürün, 10 kategori, 8 marka; çalışan ve ilgili görseller; Dyson fotoğrafı kullanmadan.
- **Çıktı:** `scripts/generate-catalog.ts` — deterministik (sabit tohumlu) üretici. 100 ürün, 27 kategori (6 ana + 21 alt), 9 marka/koleksiyon (8 marka + 1 hediye koleksiyonu), 5 kampanya, 4 paket, 8 banner, 411 yorum, popüler aramalar. Ürün tipine göre çizilen 228 özgün SVG ürün görseli ve 9 hero banner SVG'si.
- **Değerlendirme:** Görseller fotoğraf değil, düz renkli çizimlerdir; bu bilinçli bir telif tercihidir. Tüm ürün id/slug'ları ve görsel yolları API testleriyle kontrol ediliyor.
- **Manuel düzeltmeler:** Kupon fiyatı ile doğrudan indirim fiyatının aynı alanda (`salePrice`) karıştırılmaması için `couponCode` alanı eklendi; kuponlu ürünlerde `salePrice` "kupon sonrası fiyat" anlamına geliyor.

## #9 — Express API uç noktaları (Aşama 5)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5), Vitest + supertest
- **Çıktı:** 14 GET uç noktası (ürünler, öne çıkanlar, önerilenler, ürün detayı, ürün yorumları, kategoriler, kategori detayı, markalar, marka detayı, kampanyalar, kampanya detayı, bannerlar, arama, arama önerileri, sağlık). Arama, filtre (kategori, marka, fiyat aralığı, stok, kupon, etiket grupları), sıralama, sayfalama ve facet sayıları. Geçersiz parametreler Türkçe 400 hatası döndürüyor.
- **Değerlendirme:** 16 katalog testi + 2 uygulama testi geçti. Türkçe karakter duyarsız arama ("supurge" → "Süpürge") test edildi.
- **Manuel düzeltmeler:** Facet mantığı netleştirildi: aynı grup içindeki seçimler VEYA, gruplar arası VE ile birleşiyor.

## #10 — Firebase / yerel demo arka uç soyutlaması (Aşama 6)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5)
- **Prompt (özet):** Firebase Auth + Firestore; anahtarlar kaynak koda yazılmayacak.
- **Çıktı:** `services/backend/` altında ortak arayüz, Firebase uygulaması (modüler SDK, Türkçe hata eşlemesi, isteğe bağlı emulator bağlantısı) ve yerel demo uygulaması (localStorage, SHA-256 ile özetlenmiş şifre, her işlemde sahiplik kontrolü). `.env`'de Firebase değişkenleri doluysa Firebase, değilse demo modu seçiliyor. `firebase/firestore.rules`, `firestore.indexes.json`, `firebase.json`.
- **Değerlendirme:** Firebase emulator'ü bu ortamda indirilemedi (storage.googleapis.com erişimi engelli). **Bu yüzden Firebase yolu ve güvenlik kuralları canlı olarak test edilmedi**; yalnızca typecheck ve lint'ten geçti. Testler demo modunda çalıştı.
- **Manuel düzeltmeler:** Firestore'a `undefined` alan yazılmasını önlemek için `ignoreUndefinedProperties` açıldı.

## #11 — Pinia store'ları ve composable'lar (Aşama 7)

- **Tarih:** 2026-12-20
- **Araç:** Claude (Opus 5.5)
- **Çıktı:** 7 store (ui, auth, cart, favorites, addresses, orders, catalog) ve 11 composable (useApi, useAuth, useBackend, useCart, useConfirm, useDebounce, useFocusTrap, useFormValidation, useProducts, useScrollLock, useToast). 3 middleware (auth, guest, cart-not-empty).
- **Değerlendirme:** ESLint `no-dynamic-delete` ve `no-useless-assignment` kurallarına takılan iki yer vardı.
- **Manuel düzeltmeler:** Dinamik `delete` yerine `Map` + `Object.fromEntries` kullanıldı; gereksiz ilk atama kaldırıldı.

## #12 — Modal, drawer ve sayfalar (Aşama 8–9)

- **Tarih:** 2026-12-20 / 2026-12-21
- **Araç:** Claude (Opus 5.5), yerel Chrome + Playwright (ekran görüntüleri)
- **Çıktı:** Mini sepet, mobil menü, filtre paneli, giriş modali, adres ekle/düzenle modali, hızlı bakış, arama katmanı, görsel yakınlaştırma, toast'lar, onay diyaloğu, USP diyaloğu. 31 sayfa dosyası (stil rehberi dahil), 5 layout, Türkçe 404/hata sayfası.
- **Değerlendirme:** İlk ekran görüntülerinde hero görseli soldan kırpılıyordu; filtre grupları varsayılan olarak kapalı geliyordu (Boolean prop verilmediğinde `false` oluyor). `/products` ve `/search`'te `useAsyncData` `null` döndürdüğü için Nuxt uyarısı vardı.
- **Manuel düzeltmeler:** Hero için `object-position: right center`; FilterOption'a `withDefaults({ defaultOpen: true })`; `useAsyncData` nesne sarmalayıcı döndürecek şekilde değiştirildi. OG tipi `product` geçersiz olduğu için `website` yapıldı.

## #13 — Uçtan uca testler ve bulunan sepet hataları (Aşama 10)

- **Tarih:** 2026-12-21
- **Araç:** Claude (Opus 5.5), Playwright (sistem Chrome'u)
- **Çıktı:** `tests/e2e/shopping-flow.spec.ts` — 18 senaryo: mega menü, arama, filtre, ürün detayı, sepete ekleme, kupon, kayıt, giriş, ödeme adımları, sipariş onayı, hesap sayfaları, adres CRUD, favoriler, 404, mobil menü.
- **Değerlendirme:** Testler iki **gerçek hata** buldu: (1) sepete ekledikten hemen sonra (400 ms içinde) sayfa yenilenirse sepet kayboluyordu; (2) girişli kullanıcıda yenilemede misafir sepeti tekrar birleştirildiği için adetler ikiye katlanıyordu. Ayrıca seçici sorunları vardı (kısmi metin eşleşmesi, hidrasyondan önce tıklama, onay etiketindeki iç bağlantıya tıklama).
- **Manuel düzeltmeler:** Sepet localStorage'a artık her değişiklikte anında ve sahip (`owner`) bilgisiyle yazılıyor; misafir sepeti yalnızca `owner === null` ise birleştiriliyor. Bu iki durum için birim testleri eklendi (toplam 31). E2E'de `getByRole(..., { exact: true })`, `waitUntil: 'networkidle'` ve `check()` kullanıldı. 18/18 geçti.

## #14 — SEO, son kalite kapıları ve üretim derlemesi (Aşama 11–12)

- **Tarih:** 2026-12-21
- **Araç:** Claude (Opus 5.5), terminal, Playwright
- **Çıktı:** `public/robots.txt`, API'den beslenen `/sitemap.xml` sunucu rotası (142 URL). Kökten `typecheck`, `lint`, `test` (API 18 + uygulama 31) ve `build` (14 rota ön işlendi) çalıştırıldı.
- **Değerlendirme:** İlk tam typecheck, `useFormValidation` testindeki kural çağrılarında ikinci parametre eksik olduğu için hata verdi. Düzeltmeden sonra tüm kapılar geçti. Üretim çıktısına karşı e2e 18/18 geçti; 22 sayfanın 1440px taramasında ve 10 sayfanın 360px taramasında konsol hatası ya da yatay taşma görülmedi. SSR (ürün adı HTML'de), SSG (`.output/public/faq/index.html`) ve CSR (sepet kabuğu boş) curl ile doğrulandı.
- **Manuel düzeltmeler:** Kural tipinin ikinci parametresi (`all`) isteğe bağlı yapıldı. Yeni `server/routes` klasörünün görünmesi için geliştirme sunucusu yeniden başlatıldı.

## #15 — Referansla birebir görsel eşitleme turu

- **Tarih:** 2026-12-21
- **Araç:** Claude (Opus 5.5), bulut tarayıcı (dyson.com.tr, 1440px), yerel Chrome + Playwright (yan yana ekran görüntüsü)
- **Prompt (özet):** "dyson.com.tr arayüzü birebir aynı olmalı, onları değiştir."
- **Çıktı:** İçerik kabı 1270px. Ana sayfa: tek kahraman, 32px başlık, 5:4 öne çıkan kartlar ("Yeni" kalın), 1170px fırsatlar bölümü (3:4 görsel, kartın üstüne taşan rozet, 2 satır başlık), gri bant üstünde çerçeveli USP kartları, 5:4 keşfet kartları, iletişim bandı ölçüleri. Kategori ana sayfası referanstaki açılış düzenine çevrildi: kahraman, kategori karuseli, iki tam genişlik ürün bandı, USP, iletişim. Liste: kahraman sadeleşti (başlık + buton), breadcrumb kaldırıldı, "Öne Çıkanlar" başlık ölçüsü düzeldi, kartlarda fiyat bölümü subgrid ile aynı hizaya alındı, dolu madde işaretleri eklendi. Ürün detayı: 764/110/395 sütun oranı, 28px ürün adı. Sepet: 1082px kap, 627/378 sütun, referanstaki boş sepet bandı. Arama katmanı: üst şerit görünür, 68px giriş alanı, referans hizaları.
- **Değerlendirme:** typecheck, lint, 49 birim testi ve 18 e2e testi geçti (boş sepet başlığı değiştiği için 1 e2e beklentisi güncellendi).
- **Bilinçli farklar:** Logo, görseller, ürün adları ve uzun pazarlama cümleleri DYSNKLON'ya ait kaldı. Hesap/giriş, favori, mini sepet ve hızlı bakış ders gereksinimi olduğu için korunuyor.

## #16 — Başlık ve ana sayfa hero eşitlemesi

- Gerçekleşen: kapsayıcı genişliği 1270px, üst şerit 52px, menü satırı 64px; yardımcı bağlantılar yenilendi, üst şeritteki hesap bağlantısı kaldırıldı (hesap bağlantıları alt bilgide); arama kutusu, menü aralıkları, hero başlığı, düğme ve yükseklik referans ekran görüntüsüne göre ayarlandı.
- Değerlendirme: lint, typecheck, birim testleri (18 + 31) ve uçtan uca testler (18) geçti. Logo ve hero görseli projenin kendi varlıklarıdır.

## #17 — Ana sayfa "Öne çıkanlar" ve avantaj kutuları

- İki kart için özgün SVG görseller çizildi; metinler aynı kaldı.
- Avantaj kutuları kartların hemen altına alındı; "Öne çıkan fırsatlar" bölümü ana sayfadan kaldırıldı.

## #18 — Alt bilgi

- Sütunlar: Ürünler, Kurumsal çözümler, Destek, Hakkımızda; bağlantı metinleri mağazaya özgü. Yasal satıra "Hesabım" eklendi, Türkiye yanına bayrak kondu.
- Alt bilgiye kurgusal adres ve MERSİS; üçüncü iletişim kanalı kurgusal numaralı WhatsApp.
- Alt bilgideki ve ana sayfa altındaki "kurgusal" notları kaldırıldı (ödeme adımındaki simülasyon uyarıları duruyor).
- Ana sayfa dipnotu nötr metinle geri kondu; diğer sayfalardaki "kurgusal / simülasyon / ders projesi" ifadeleri sadeleştirildi. Ödeme adımında "ödeme alınmaz" bilgisi kaldı.
- Alt bilgide sütun ve satır aralıkları ayarlandı; bağlantı metinleri mağazaya özgü kaldı.

## #19 — Mega menü içerikleri

- "Süpürge & Islak zemin temizleyici", "Saç bakımı" ve "Hava temizleyici & Fan" menüleri ekran görüntülerindeki iki sütunlu ("Keşfet" / "Daha fazlası") düzene getirildi; karalanan yerlere "Dysnklon'ı" yazıldı.
- Panel rengi `--c-mega` #222222 oldu; sütun ve satır aralıkları görüntülerin ölçeğine göre ayarlandı. Mobil menü aynı veriyi ve sütun başlıklarını kullanır.


## #20 — Ağız bakımı ve Aydınlatma menüleri

- İki menü ekran görüntülerindeki "Keşfet" / "Daha fazlası" içeriğine getirildi; karalanan yerlere "Dysnklon" yazıldı.
- "Solarcycle Morph™" kullanıcı isteğiyle görüntüdeki gibi yazıldı (§0 marka kuralından sapma).


## #21 — Destek menüsü

- Ekran görüntüsündeki "Keşfet" / "Daha fazlası" içeriği eklendi; karalanan yere "MyDYSNKLON" yazıldı.


## #22 — Öne çıkan fırsatlar

- Ana sayfaya, "Öne çıkanlar"ın üstüne dörtlü fırsat vitrini eklendi; katalogdaki benzer ürünler (vx-032, vx-005, vx-018, vx-030) kullanıldı. Görseller özgün SVG (`scripts/generate-deals.mjs`).


## #23 — Süpürge aksesuarları sayfası ve üst menü

- Aksesuar sayfası ekran görüntülerindeki yerleşime göre kuruldu: tür sekmeleri, cihaza göre filtre, uyumlu cihaz listeli kartlar, "Haber Ver", sayfalama, SSS. 101 ürün ve görselleri özgündür (`scripts/generate-accessories.mjs`).
- 1280–1439 px aralığında "Destek" menüsünün arama kutusuyla çakışması giderildi.
- Katalog büyüdüğü için API sayfalama testi toplam sayıdan hesaplanacak şekilde güncellendi.


## #24 — Ürün sayıları

- Kategori sayıları referans sitede 24.12.2026 tarihinde okunan sayılara eşitlendi (`scripts/match-counts.mjs`): süpürge 20, saç cihazı 20, saç bakım ürünü 24, saç aksesuarı 86, süpürge aksesuarı 101, filtre/kumanda 17, ağız 9, hava 11, aydınlatma 2.
- Fazla ürünler yorumlarıyla birlikte kaldırıldı. Yeni ürünlerin yorumu yoktur; yorumsuz ürünlerde puan gösterilmez.
- "Diş macunu ve ağız bakım suyu" alt kategorisi eklendi.


## #25 — Listeleme sayfaları

- Filtre paneli ve kartlar ekran görüntüsüne göre düzenlendi: Tip, Kullanım şekli, Çalışma süresi, iki tonlu renk yuvarlakları, tam genişlik düğme, en çok 3 ürünlük karşılaştırma.
- Kablosuz süpürge sayfası 12, ıslak zemin sayfası 6 ürün gösterir (`liste:` etiketiyle ikinci sayfada listeleme).
- Stokta olmayan ürünler "Haber Ver" ile listelenir.
- Sekme simgesi büyük D oldu.

## #26 — Stok, kategoriye özel filtreler, sık sorulan sorular

- Stokta olmayan ürün sayısı ve türü referansa göre ayarlandı (`scripts/stock-filters.mjs`): süpürge 0, süpürge aksesuarı 30, saç cihazı 1, bakım ürünü 1, saç aksesuarı 40, ağız 2, hava 0, filtre 8.
- Süpürge aksesuarında referansın 1, 4, 5 ve 9. sayfaları okunamadı; 30 türün 5'i kullanıcının ekran görüntüsü listesinden alındı.
- Filtre grupları kategoriye göre ayrıldı. Islak kuru, kablolu ve el süpürgesi sayfaları referansta ayrıca kontrol edilmedi.
- Sık sorulan sorular: kablosuz süpürge, saç düzleştirici, saç aksesuarları, filtreler, hava temizleme (süpürge aksesuarında vardı, metinler eşitlendi). Sorular marka/model adı dışında aynıdır, yanıtlar özgündür.
- Saç şekillendirme fırçası ayrı alt kategori oldu (şekillendirici 7); ıslak zemin sayfası 7 ürün.

## #27 — Fiyat listesi ve üç süpürge sayfası

- Liste ve kupon (sepette) fiyatları referans mağazaya göre ayarlandı (`scripts/prices.mjs`, 24.12.2026). Ürünler kurgusal olduğu için eşleştirme ürün tipine göredir; kupon kodları ve metinler özgündür. İndirimli r serisi karşılığı Aeris Sonic'te 16.199,40 ₺.
- Saç aksesuarı sayfalarının 1-5'i okundu; 6-8 okunmadı. Listede karşılığı görülmeyen aksesuar türleri (ör. seyahat kılıfı, mat, toz haznesi, yedek hortum) eski fiyatında kaldı.
- Islak kuru (kısayol karoları + 3 kart), kablolu (3 ürün, referans filtreleri) ve el süpürgesi ("Model Seçin") sayfaları ekran görüntülerine göre düzenlendi (`scripts/pages.mjs`). "Oynat" video yerine ürün çizimlerini sırayla gösterir.
- Kontrol: 18 API + 31 uygulama testi, 18 Playwright testi, lint ve typecheck geçti.

## #28 — Sık sorulan sorular sayfası

- `/faq` sayfasındaki 46 soru kullanıcının ekran görüntülerindeki metinlerle değiştirildi; karalı yerlere "Dysnklon" yazıldı. Referanstaki ürün adları yerine projedeki adlar kullanıldı (Aeris Wrap, Aeris Sonic, Sleek Air). Yanıtlar özgündür ve sitenin teslimat, iade ve garanti bilgileriyle uyumludur.
- Kontrol: 18 API + 31 uygulama testi, 18 Playwright testi, lint ve typecheck geçti.

## #29 — Firebase kontrolü (gereksinim belgesine göre)

- `firebase.ts`'nin yazdığı veriler `firestore.rules` ile elle karşılaştırıldı. Düzeltilenler: adres düzenlemede fazladan `id` alanı (kural reddederdi), olmayan siparişi okurken "yetki yok" hatası, kayıt sırasında profilin üzerine yazılabilmesi, silinen telefonun kalması, adres formunda kuraldaki uzunluk sınırlarının olmaması, README'deki PowerShell'de çalışmayan komut.
- 2 birim testi eklendi (SDK taklit edilir). 18 API + 33 uygulama testi, 18 Playwright testi, lint ve typecheck geçti.
- Firebase emulator'ü indirilemediği için gerçek Firebase bağlantısı ve güvenlik kuralları çalıştırılarak denenmedi.

## #30 — Windows'ta "useCartStore is not defined" hatası ve kurulum dosyaları

- Kullanıcının bilgisayarında otomatik yüklenen mağaza kodu bulunamadı. Nedeni tespit edilemedi; store, composable ve yardımcı işlevler artık açıkça `import` ediliyor. Otomatik yükleme kapatılarak hata taklit edildi ve düzeltme denendi.
- `cart.test.ts` içindeki `useBackend` taklidi `vi.mock` ile güncellendi.
- `kur.bat` (Firebase ayarını panodan okur) ve `baslat.bat` eklendi. Windows'ta denenmedi.
