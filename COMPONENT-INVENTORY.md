# COMPONENT-INVENTORY.md — Bileşen Envanteri (Atomic Design)

Her bileşen için: **dosya**, referanstaki karşılığı ve kullanıldığı yerler. Adlandırma: `components/<seviye>/<PascalCase>.vue`; Nuxt otomatik içe aktarımında önek ile çağrılır (ör. `<AtomsButton>` yerine `pathPrefix: false` ile `<BaseButton>`). Atomlar `Base*` önekli.

## ATOMS (19) — hedef ≥15

| # | Bileşen | Referans karşılığı | Props (özet) |
|---|---|---|---|
| 1 | `BaseButton` | Yeşil / gri / koyu / metin butonlar | `variant: primary\|secondary\|dark\|link\|ghost`, `size`, `block`, `loading`, `to` |
| 2 | `BaseInput` | Ödeme formu kutuları (keskin köşe, 1px gri çerçeve, ~56px) | `modelValue`, `type`, `prefix` ("+90 5"), `invalid` |
| 3 | `BaseIcon` | Büyüteç, sepet, chevron, ok, saat, kilit, kamyon vb. | `name`, `size` (inline SVG sprite) |
| 4 | `BaseBadge` | "Kupon fırsatı" (mavi), "Sadece …'da" (siyah), "Yeni" (turuncu çerçeve) | `tone: blue\|black\|new\|bestseller` |
| 5 | `BasePrice` | `55.999,00 ₺` biçimi | `amount`, `old?`, `size`, `tone` (tr-TR Intl) |
| 6 | `BaseRating` | 5 yıldız + puan + (yorum) | `value`, `count`, `showCount` |
| 7 | `BaseCheckbox` | Filtre / onay kutuları (kare, keskin) | `modelValue`, `label` |
| 8 | `BaseRadio` | Ödeme yöntemi, adres seçimi | `modelValue`, `value`, `name` |
| 9 | `BaseSwitch` | "Stokta olmayan ürünleri gizle" | `modelValue` |
| 10 | `BaseLabel` | Form etiketleri ("Email adresi*") | `for`, `required` |
| 11 | `BaseDivider` | İnce gri ayraç | `spacing` |
| 12 | `BaseSpinner` | "Yükleniyor..." göstergesi | `size` |
| 13 | `BaseTooltip` | Telefon alanı tooltip'i | `text`, `placement` |
| 14 | `BaseAvatar` | Hesap menüsü baş harfi (ders gereksinimi) | `name`, `src?` |
| 15 | `BaseSkeleton` | Yükleme iskeleti | `width`, `height`, `variant: rect\|text\|circle` |
| 16 | `BaseTag` | Mavi "Ücretsiz", "stokta mevcut" | `tone` |
| 17 | `BaseSelect` | İl / İlçe / Sırala açılır listeleri | `modelValue`, `options`, `disabled` |
| 18 | `BaseLogo` | Özgün DYSNKLON wordmark (SVG) | `tone: light\|dark` |
| 19 | `BaseImage` | Oranlı, lazy, hata yedekli görsel | `src`, `alt`, `ratio` |

## MOLECULES (19) — hedef ≥12

| # | Bileşen | Referans karşılığı | Kullanılan atomlar |
|---|---|---|---|
| 1 | `SearchBar` | Header'daki "Ara" kutusu (tıklayınca katman açar) | Icon, Input |
| 2 | `ProductPrice` | Fiyat + "Sepette: …" + kupon kodu + taksit notu | Price, Tag |
| 3 | `ProductRating` | Yıldız + puan + altı çizili (sayı) bağlantı | Rating |
| 4 | `QuantitySelector` | Sepetteki pill: çöp/– · sayı · + | Button, Icon |
| 5 | `FormField` | Etiket + input + hata mesajı | Label, Input, Select |
| 6 | `Breadcrumb` | "Ürünler > Kategori > Ürün" | Icon |
| 7 | `CartItem` | Sepet ürün kartı | Image, Price, QuantitySelector, Accordion |
| 8 | `NavigationItem` | Ana menü öğesi + klavye "sub-menu" butonu | Icon |
| 9 | `FilterOption` | Akordeon filtre grubu (başlık + checkbox listesi) | Checkbox, Icon |
| 10 | `AddressCard` | Kayıtlı adres kartı (seç/düzenle/sil) | Radio, Button |
| 11 | `NewsletterForm` | Pazarlama izni / e-posta kaydı | Input, Checkbox, Button |
| 12 | `Pagination` | "‹ 1 2 3 4 ›" | Button, Icon |
| 13 | `UspItem` | İkon + "Ücretsiz kargo" + "Detaylı bilgi" | Icon |
| 14 | `CategoryTile` | Karusel kare kartı / hub portre kartı | Image |
| 15 | `CouponBox` | Açık mavi kutu: hediye küçük resimleri + kupon metni | Image, Tag |
| 16 | `AccordionItem` | SSS / Kutu içeriği / sepet bilgi sekmeleri | Icon |
| 17 | `ReviewCard` | Yorum kartı (başlık, kullanıcı, tarih, yıldız, metin) | Rating, Icon |
| 18 | `ContactChannel` | Telefon / E-posta / WhatsApp ikonu + etiket | Icon |
| 19 | `StepHeader` | Ödeme "① Teslimat Bilgileri" | – |

## ORGANISMS (26) — hedef ≥8

| # | Bileşen | Referans karşılığı |
|---|---|---|
| 1 | `AppHeader` | 2 satırlı siyah header (yardımcı şerit + ana nav + arama + sepet + hesap) |
| 2 | `CheckoutHeader` | Minimal siyah header (logo + "Güvenli alışveriş") |
| 3 | `MegaMenu` | Koyu gri tam genişlik panel, 2 sütun ("Keşfet" / "Daha fazlası") |
| 4 | `MobileMenu` | Tam ekran siyah akordeon menü |
| 5 | `SearchOverlay` | Tam ekran siyah arama katmanı + En çok arananlar + canlı öneriler |
| 6 | `AppFooter` | 4 kolon + yasal satır + adres; mobilde akordeon |
| 7 | `FooterMinimal` | Sepet/ödeme footer'ı |
| 8 | `HeroBanner` | Siyah kahraman (metin sol / görsel sağ; mobilde istif) |
| 9 | `HeroCarousel` | Çok slaytlı kahraman (ders gereksinimi; referansta tek slayt) |
| 10 | `CategoryCarousel` | Ana sayfa kategori kaydırıcısı |
| 11 | `ProductCardGrid` | 3 sütun listeleme ızgarası |
| 12 | `ProductCard` / `ProductCardFeatured` / `ProductCardCompact` / `ProductRow` | Listeleme kartı / büyük öne çıkan kart / ana sayfa fırsat kartı / arama satırı |
| 13 | `FilterSidebar` | Sol filtre paneli (masaüstü) / alt çekmece (mobil) |
| 14 | `ListingToolbar` | "Filtreleri gizle · N ürün · Sırala" |
| 15 | `ProductGallery` | Dikey küçük resim + ana görsel + büyütme |
| 16 | `ProductBuyBox` | PDP bilgi sütunu + model seçici + sepete ekle |
| 17 | `StickyAddToCart` | PDP sağ alt yapışkan kutu |
| 18 | `BundleOffer` | "Birlikte al" paket bloğu |
| 19 | `ReviewsCarousel` | Değerlendirme özeti + yorum karuseli |
| 20 | `UspStrip` | 4'lü avantaj şeridi |
| 21 | `MiniCart` | Sağdan açılan sepet çekmecesi (ders gereksinimi) |
| 22 | `CheckoutSummary` | Ödeme/sepet sağ sütun özeti |
| 23 | `CheckoutForm` | Teslimat + ödeme adımları |
| 24 | `ContactBand` | "Bize ulaşmak çok kolay." |
| 25 | `FaqSection` | Çapa butonları + akordeon grupları |
| 26 | `AccountSidebar` | Hesap sayfaları yan menüsü |

## Overlay bileşenleri (organism)

| Bileşen | Tür |
|---|---|
| `BaseModal` (atom-üstü kabuk, organism klasöründe `AppModal`) | Odak kapanı, ESC, dış tıklama, `aria-modal` |
| `AppDrawer` | Sağ/sol/alt çekmece kabuğu |
| `LoginModal`, `AddressModal` (ekle/düzenle), `QuickViewModal`, `ImageZoomModal`, `ConfirmDialog`, `InfoDialog` (USP detayları) | Modal içerikleri |
| `ToastContainer` | Sağ üst bildirim yığını |

## TEMPLATES / LAYOUTS (5) — hedef ≥4

| Layout | İçerik |
|---|---|
| `default` | AppHeader + `<slot>` + AppFooter + SearchOverlay + MiniCart + Toast |
| `auth` | Sade header (logo) + ortalanmış form kartı |
| `checkout` | CheckoutHeader + 2 sütun + FooterMinimal |
| `account` | AppHeader + AccountSidebar + içerik + AppFooter |
| `minimal` | Sepet için: AppHeader + FooterMinimal |

## Hiyerarşi kuralı
Atom → Molecule → Organism → Layout → Page. Bir seviye yalnızca kendinden **alt** seviyeleri içe aktarır; atomlar store/composable kullanmaz (yalnızca props/emit).
