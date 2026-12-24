# PAGE-INVENTORY.md — Sayfa Envanteri

Sütunlar: **Referans URL** (gözlenen) → **Proje route'u** · **Render** · **Layout** · **Durum** (G = gözlendi, K = kısmen gözlendi, Y = referansta yok/erişilemedi → ders gereksinimi olarak tasarlanacak)

## A. Referansta gözlenen sayfalar

| # | Sayfa | Referans URL | Proje route | Render | Layout | Durum |
|---|---|---|---|---|---|---|
| 1 | Ana sayfa | `/` | `/` | SSR | default | G |
| 2 | Kategori hub (ör. Saç bakımı, Süpürge) | `/products/hair-care`, `/products/vacuum-cleaners` | `/category/[slug]` | SSR | default | G |
| 3 | Alt kategori / ürün listeleme | `/products/cord-free` | `/category/[slug]/[sub]` | SSR | default | G |
| 4 | Tüm ürünler ("Model seçin", "Tümünü incele") | `/shop/supurgeler`, `/shop/sac-bakimi` | `/products` | SSR | default | K (link görüldü) |
| 5 | Ürün detay (PDP) | `/products/cord-free/v16-…` | `/product/[id]` | SSR | default | G |
| 6 | Hediye seçimi ara sayfası (sepete ekleme sonrası) | `/checkout/cart/configure/…` | `/cart/configure/[id]` | CSR | default | G |
| 7 | Arama sonuçları | `/catalogsearch/result/?q=` | `/search?q=` | SSR | default | G |
| 8 | Kampanyalar ana sayfası | `/dyson-firsatlar` | `/campaigns` | SSR | default | G |
| 9 | Kampanya detay (kategori fırsatları) | `/dyson-firsatlar/sac-bakimi` | `/campaign/[slug]` | SSR | default | K |
| 10 | Hediye fikirleri (koleksiyon) | `/hediye-fikirleri` | `/brand/[slug]` → koleksiyon | SSR | default | K |
| 11 | Sepet | `/checkout/cart/` | `/cart` | CSR | default (sadeleştirilmiş footer) | G |
| 12 | Ödeme – adım 1 Teslimat | `/checkout/` | `/checkout` | CSR | checkout | G |
| 13 | SSS | `/destek/sikca-sorulan-sorular` | `/faq` | SSG | default | G |
| 14 | Destek ana sayfası | `/destek` | `/support` | SSG | default | K |
| 15 | İletişim | `/destek/iletisime-gecin` | `/contact` | SSG | default | K (link) |
| 16 | Hakkımızda | `/destek/dyson-hakkinda` | `/about` | SSG | default | K (link) |
| 17 | Teslimat ve iade koşulları | `/destek/teslimat-kosullari` | `/returns` | SSG | default | K (link) |
| 18 | Gizlilik (harici) | `privacy.dyson.com` | `/privacy` | SSG | default | K (link) |
| 19 | Garanti koşulları | `/destek/garanti-kosullari` | `/warranty` | SSG | default | K (link) |
| 20 | Sipariş takibi | `/siparis-takibi` | `/order-tracking` | CSR | default | K (link) |

## B. Referansta olmayan / erişilemeyen — ders gereksinimi

| # | Sayfa | Proje route | Render | Layout | Middleware |
|---|---|---|---|---|---|
| 21 | Ödeme – adım 2 Ödeme (simüle) | `/checkout` (adım durumu) | CSR | checkout | `auth`, `cart-not-empty` |
| 22 | Sipariş onayı | `/checkout/success/[orderNo]` | CSR | checkout | `auth` |
| 23 | Giriş | `/login` | CSR | auth | `guest` |
| 24 | Kayıt | `/register` | CSR | auth | `guest` |
| 25 | Şifre sıfırlama | `/forgot-password` | CSR | auth | `guest` |
| 26 | Hesabım (özet) | `/account` | CSR | account | `auth` |
| 27 | Profilim | `/account/profile` | CSR | account | `auth` |
| 28 | Siparişlerim | `/account/orders` | CSR | account | `auth` |
| 29 | Sipariş detayı | `/account/orders/[id]` | CSR | account | `auth` |
| 30 | Adreslerim | `/account/addresses` | CSR | account | `auth` |
| 31 | Favorilerim | `/account/favorites` | CSR | account | `auth` |
| 32 | Marka sayfası | `/brand/[slug]` | SSR | default | – |
| 33 | 404 | `error.vue` (statusCode 404) | – | – | – |
| 34 | Genel hata | `error.vue` (diğer) | – | – | – |

**Toplam:** 30+ benzersiz route (zorunlu 15'in üstünde). Dinamik/iç içe rotalar: `/category/[slug]`, `/category/[slug]/[sub]`, `/product/[id]`, `/brand/[slug]`, `/campaign/[slug]`, `/account/orders/[id]`, `/checkout/success/[orderNo]`, `/cart/configure/[id]` (8 adet; zorunlu 4).

---

## C. Sayfa bazlı bölüm sıraları (referanstan)

### 1. Ana sayfa
1. Header (2 satır)
2. **Kahraman** — siyah zemin; solda 2 satırlı başlık (ince + kalın), 2 satır "+ …" avantaj metni, yeşil "Satın al" butonu; sağda tam taşan ürün yakın plan görseli
3. **Kategori karuseli** — 9 öğe; kare görsel (~192px, radius 8) + altında etiket; sağda daire ok
4. **"Öne çıkanlar"** — 2 büyük kampanya kartı (görsel + başlık + açıklama + "Satın al →")
5. **"Öne çıkan fırsatlar"** — 4 ürün kartı yatay (rozet, görsel, ad, fiyat)
6. **Avantaj şeridi (USP)** — 4 öğe: Ücretsiz kargo · 14 gün içinde iade · Vade farksız 9 taksit · 2 yıl garanti (ikon + başlık + alt link; tıklanınca bilgi penceresi)
7. **"Daha fazlasını keşfedin"** — 3 büyük görsel kart (görsel üstte, başlık + kısa metin + "Satın al →")
8. Dipnot paragrafı (küçük, gri)
9. **"Bize ulaşmak çok kolay."** — 3 ikonlu kanal: Telefon · E-posta · WhatsApp
10. Footer

### 2. Kategori hub (Saç bakımı)
Kahraman (ana sayfa stili) → "Kategoriye göre keşfedin" (ortalı başlık, **4 sütun** dikey portre kartlar, 8 öğe) → "Öne Çıkanlar" büyük ürün kartları (2'li) → 2 adet tam genişlik tanıtım bandı (logo + başlık + "Satın al") → USP şeridi → dipnot → footer.

### 3. Alt kategori / ürün listeleme (Kablosuz süpürgeler)
1. Breadcrumb yok; tam genişlik **video kahraman** (~390px): sol üstte H1 + yeşil "Size en uygun …'ı bulun" butonu, sağ altta duraklat butonu
2. **"Öne Çıkanlar / Yıl Sonu Fırsatları"** (iki satırlı başlık) — 2 sütun büyük kart: rozet (mavi/siyah), ad (26px/300), madde işaretleri, mavi kampanya notu, yıldız + yorum sayısı, büyük mavi fiyat, açık mavi kupon kutusu (hediye küçük resimleri + "Sepette: … / Kupon kodu: …"), yeşil "Sepete Ekle" + gri "Ürünü İncele"
3. **Araç çubuğu** (yapışkan, beyaz, alt çizgi): solda "⇆ Filtreleri gizle", ortada "12 ürün", sağda "Sırala [En yeni ▾]"
4. **Sol filtre paneli** (~280px, kendi içinde kaydırmalı): "Stokta olmayan ürünleri gizle" anahtarı; akordeon gruplar — Tip, Kullanım şekli, Çalışma süresi, Renk seçeneği (renk örnekleri link), Hazne hacmi, Ağırlık, Teknoloji (checkbox listeleri)
5. **3 sütun ürün ızgarası** — kart: sol üst mavi rozet, ortada ürün görseli (~150px), "Yeni" (turuncu), ad, kalın vurgulu özellik maddeleri, yıldız + (yorum), "2 renk seçeneği", "x başlık ve y aksesuar"; alt bölüm (ayraçla): fiyat, mavi kupon metni, yeşil "Sepete Ekle", "☐ Karşılaştır"

### 4. Ürün detay (PDP)
1. Breadcrumb şeridi (Ürünler > Kategori > Ürün; ayraç `>`; alt çizgi)
2. **Galeri**: solda dikey küçük resim şeridi (~10 öğe, seçili olan siyah çerçeveli, video küçük resminde ▶), ortada büyük görsel (açık gri zemin), önceki/sonraki
3. **Bilgi sütunu**: "Yeni" (turuncu çerçeveli) + "Kupon fırsatı" (mavi) rozetleri; ürün logosu/adı; yıldız + (yorum); kısa açıklama; büyük tam ad (32px/300); özellik grupları (kalın alt başlık + madde listesi); "stokta mevcut"; fiyat; taksit notu + "Kampanya koşulları" linki; **"Model seçin:"** segment (Kuru / Islak ve kuru); kupon kutusu; kampanya süresi uyarısı (saat ikonu); yeşil "Sepete Ekle"
4. **Yapışkan sepete ekle kutusu** (sağ alt)
5. **"Birlikte al" paketi**: 2 ürün kartı + sağda Toplam (üstü çizili eski fiyat / yeni fiyat mavi) + Kazancınız + yeşil "Birlikte al" + "Daha fazla bilgi edinin"
6. USP şeridi
7. **Değerlendirmeler**: genel puan (3.8/5), yıldızlar, öneri yüzdesi, "Tüm değerlendirmeler" linki; yorum karuseli (başlık, kullanıcı | "Kullanıcı bu ürünü satın aldı", tarih | şehir, yıldız, metin) + nokta sayfalama
8. "…yakından tanıyın" video bölümü
9. **"Özellikler"** akordeon başlığı + özellik karuseli (görsel + kısa başlık, sayfa içi çapa)
10. **"Kutu İçeriği"**: solda ana ürün görseli; sağda 2 sütun aksesuar listesi (ikon + ad + açıklama)
11. Tam genişlik anlatım bölümleri (siyah/beyaz dönüşümlü, büyük görsel + başlık + paragraf, video + duraklat)
12. "Daha fazlasını keşfet" akordeon → diğer anlatım blokları

### 5. Sepete ekleme sonrası hediye ara sayfası
Breadcrumb → solda "Hediye Fırsatı" + "Hediye ürünlerinizi sepetinize eklemeyi unutmayın." + 3 kart (görsel, ad, madde listesi, üstü çizili "Satış Fiyatı", mavi "Ücretsiz", koyu "Ürün Seçin") → sağda "Sepetinizdekiler" özet kutusu (ürün, fiyat, "0/3 ürün seçildi"), Toplam, yeşil "Alışveriş Sepetine Git".

### 6. Arama sonuçları
Büyük satır içi arama kutusu (sayfa içinde, 40px yazı, alt çizgi, temizle ⊗ + büyüteç) → "48 sonuç **terim** Ürünlerde yapılan" → **liste görünümü** (her satır: solda küçük görsel ~80px, ortada büyük ad 30px/300, kalın hediye notu, gri açıklama satırları, yıldız, fiyat, "→ Daha fazlasını keşfedin"; sağda yeşil "Sepete Ekle"; satırlar arası ayraç) → sayfalama (‹ 1 2 3 4 ›).

### 7. Kampanyalar
Yapışkan koyu gri alt çubuk ("Yıl sonu fırsatları ▾" açılır + sağda yeşil "Modeli Seçin") → kahraman → **ikonlu kategori çapası** (7 öğe: Tüm fırsatlar, Birlikte al, Öne çıkan, Süpürge, Saç bakımı, Hava temizleyici, Aksesuar) → açık gri zeminde "Birlikte al" paket blokları → "Tüm birlikte al fırsatlarını keşfet" → "Öne çıkan fırsatlar" (büyük kartlar) → kategori bazlı fırsat bölümleri.

### 8. Sepet
Başlık "Sepetiniz (1)" + sağda "Alışverişe devam edin." → ürün kartı (görsel, ad, ürün kodu, içerik notu, mavi sosyal kanıt "Son 48 saatte … kişi", hardal kampanya notu, fiyat, **pill miktar seçici: çöp kutusu · sayı · +**, "Kutu içeriği" akordeon) → "Ödeme ve Sipariş Detayları" akordeonları → sağ sütun "Sipariş Detayı": "✓ Ücretsiz kargo" kutusu, "İndirim kodunuz var mı? +" açılır, Ara toplam, **Sipariş Toplamı**, yeşil "Alışverişi tamamla →", "🔒 Güvenli alışveriş", kart logoları. **Sepette footer sadeleşiyor** (yalnızca yasal linkler + iletişim).

### 9. Ödeme
**Ayrı minimal header**: siyah, solda logo, sağda "🔒 Güvenli alışveriş"; ana navigasyon yok. Başlık "Sepet". Sol: numaralı adım kartları — "① Teslimat Bilgileri" (açık) / "② Ödeme" (kapalı). Form: 2 sütun ızgara (E-posta, Cep telefonu "+90 5" önekli, Adı, Soyadı), pazarlama onay kutusu, "Teslimat Adresi" (Mahalle, Sokak…, İl açılır listesi → İlçe bağımlı açılır listesi, Site/bina, Posta kodu, Ülke: Türkiye), "Ürününüzü Kaydettirin" onay kutusu, "Ödeme ekranına devam edin". Sağ: sipariş özeti kartı ("Detayları Göster" akordeon), Kargo bedeli Ücretsiz, Sipariş Toplamı, gri "Siparişi Düzenle", "Ödeme yöntemleri" kart logoları.

### 10. SSS
Kahraman (siyah, solda H1, sağda ürün görseli) → **çerçeveli kategori çapa butonları** (Zemin bakımı, Saç bakımı, Hava temizleyici, Siparişler, İadeler, Servis) → daraltılmış kap (~1060px) içinde bölüm başlıkları + akordeon soru listesi → "Sayfa Başına Dön" → USP şeridi → iletişim bandı → footer.
