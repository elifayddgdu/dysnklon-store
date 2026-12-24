# REFERENCE-ANALYSIS.md — dyson.com.tr Referans Analizi

> **İnceleme tarihi:** 20 Aralık 2026 · **Araç:** Bulut tarayıcı (Chromium), 1440×900 masaüstü ve 500×900 dar görünüm
> **Yöntem:** Site normal bir ziyaretçi gibi gezildi; çerezlerde "Kabul etmeden devam et" tercih edildi. Sipariş verilmedi, form gönderilmedi, giriş yapılmadı.
> **Ölçüler:** Ekran görüntülerinden (0.96 ölçek düzeltmesiyle) okunmuş **yaklaşık** değerlerdir; geliştirici araçlarıyla piksel ölçümü yapılamadı. Aşama 4'te yan yana karşılaştırmayla ince ayar yapılacak.

---

## 0. Marka / hukuki çerçeve (proje kararı)

| Konu | Karar |
|---|---|
| Marka adı | **DYSNKLON** (kurgusal). "Dyson" adı, logosu, ürün adları (V16, Airwrap, Supersonic…) ve ™ işaretli teknoloji adları **kullanılmayacak**. |
| Logo | Referanstaki gibi küçük harfli, geometrik, tek renk (beyaz) bir wordmark — **özgün** çizim (SVG). |
| Görseller | Referans fotoğraflar indirilmeyecek. Ürün görselleri: telif-serbest kaynaklar (Unsplash/Pexels lisanslı) + özgün SVG ürün silüetleri. Siyah zemin üstünde yakın plan "teknik" kahraman görselleri için özgün degrade/3B-benzeri SVG kompozisyonlar. |
| Metinler | Pazarlama metinleri yeniden yazılacak; yalnızca genel kullanıcı arayüzü etiketleri (ör. "Sepete Ekle", "Ara", "Ücretsiz kargo") ortak e-ticaret dili olduğu için benzer kalabilir. |
| Font | Referans kurumsal bir Futura türevi kullanıyor (lisanslı). Yerine görsel olarak en yakın açık lisanslı font: **Jost** (Google Fonts, OFL). |

Yerleşim, ızgara, boşluk, renk rolleri ve etkileşim davranışları referansa yakın kurulacak.

---

## 1. Genel görsel dil

- **Karakter:** Siyah/beyaz yüksek kontrast, çok sade. Kahraman alanları **saf siyah zemin** üzerinde ürünlerin yakın plan detayları. İçerik alanları beyaz veya çok açık gri (#f7f7f7 civarı).
- **Vurgu rengi:** Tek bir parlak **yeşil** — birincil eylem butonları (Satın al, Sepete Ekle, Alışverişi tamamla) ve sepet rozeti.
- **İkincil vurgu:** **Mavi** — kampanya rozetleri ("Kupon fırsatı"), kupon/sepet fiyat bilgisi metinleri, bağlantılar, "Ücretsiz" etiketleri.
- **Turuncu/kahverengi:** "Yeni" etiketi metni; kampanya tarih uyarısı (saat ikonlu, hardal/zeytin tonu).
- **Köşe yarıçapı:** Butonlarda **0** (keskin dikdörtgen). Kartlarda 0 veya çok hafif; kategori karusel görsellerinde ~8px. Sepet miktar seçicide tam yuvarlak (pill).
- **Gölge:** Neredeyse hiç; kartlar ince 1px açık gri çerçeveyle ayrılıyor.
- **Tipografi:** Geometrik sans-serif. Başlıklarda **ince (Light/300)** ağırlık + büyük punto; vurgu satırları **Medium/500–600**. Gövde 16px civarı.

## 2. Renk paleti (yaklaşık, ekran görüntüsünden)

| Rol | Değer (yakl.) | Kullanım |
|---|---|---|
| `--c-black` | `#000000` | Header, kahraman zemini, arama katmanı, mobil menü |
| `--c-mega` | `#222222` | Mega menü paneli zemini |
| `--c-subnav` | `#3d3d3d` | Kampanya sayfası yapışkan alt çubuk |
| `--c-white` | `#ffffff` | Sayfa zemini, header metni |
| `--c-bg-soft` | `#f7f7f7` | Listeleme sayfası zemini, öne çıkan bölüm |
| `--c-border` | `#e3e3e3` | Kart çerçeveleri, ayraçlar |
| `--c-text` | `#333333` | Gövde metni |
| `--c-text-muted` | `#666666` | Açıklama, ikincil metin |
| `--c-green` | `#77b82a` | Birincil buton, sepet rozeti |
| `--c-green-hover` | `#66a01f` | Hover (tahmini; doğrulanacak) |
| `--c-blue` | `#0066cc` | Rozet zemini, kupon metni, link |
| `--c-blue-soft` | `#ebf3fc` | Kupon/hediye bilgi kutusu zemini |
| `--c-orange` | `#b85c00` | "Yeni" etiketi |
| `--c-olive` | `#8a7a00` | Kampanya süresi uyarısı |
| `--c-star` | `#f5c518` | Yıldız puanı |
| `--c-grey-btn` | `#ebebeb` | İkincil buton ("Ürünü İncele", "Siparişi Düzenle") |
| `--c-dark-btn` | `#333333` | Koyu buton ("Ürün Seçin") |

## 3. Izgara ve boyutlar (1440px görünümde)

| Öğe | Değer (yakl.) |
|---|---|
| İçerik kabı | `max-width: 1280px`, ortalanmış; 1440'ta yanlarda ~78px boşluk |
| Yan iç boşluk (mobil) | ~24px (500px görünümde 24–26px) |
| Üst yardımcı şerit yüksekliği | ~52px (logo solda, 5 yardımcı link sağda) |
| Ana navigasyon satırı | ~63px (kategori linkleri solda; arama kutusu + sepet sağda) |
| Toplam header | ~115px masaüstü · ~64px mobil (tek satır) |
| Arama kutusu (header) | ~216×34px, beyaz, köşe ~2px, solda büyüteç ikonu, placeholder "Ara" |
| Ana sayfa kahramanı | ~560px yükseklik; metin sol sütunda (~%40), görsel sağda tam taşmalı |
| Kategori kahramanı (liste) | ~390px; tam genişlik video/görsel, sol üstte başlık + yeşil buton |
| Bölümler arası dikey boşluk | ~64–80px |
| Ürün listeleme ızgarası | Sol filtre paneli ~280px + 3 sütun kart (kart ~300px geniş), sütun arası ~28px |
| PDP | Sol: dikey küçük resim şeridi (~95px) + ana görsel (~650px); sağ: bilgi sütunu ~380px |
| Sepet | Sol sütun ~605px (ürünler) + sağ sütun ~365px (sipariş detayı); kap ~1045px |

## 4. Tipografi ölçeği (yakl.)

| Token | Boyut / ağırlık | Örnek |
|---|---|---|
| `display` | 40–44px / 300 + 600 vurgulu satır | Kahraman: "…teknoloji." (300) / "Yıl sonu fırsatları" (600) |
| `h1-page` | 40px / 300 | "Kablosuz süpürgeler", "Sıkça sorulan sorular" |
| `h2-section` | 28–32px / 300 | "Öne çıkanlar", "Kategoriye göre keşfedin" (ortalı) |
| `h2-card-lg` | 24–26px / 300 | Öne çıkan büyük kart ürün adı |
| `h3-card` | 17–18px / 400 | Listeleme kartı ürün adı (satır yüksekliği ~1.75) |
| `price-lg` | 32px / 500, mavi | Öne çıkan kart fiyatı |
| `price` | 24px / 400 | Listeleme kartı fiyatı |
| `nav` | 15px / 400, beyaz | Ana menü |
| `nav-util` | 13px / 400 | Üst yardımcı linkler |
| `body` | 16px / 400 | Gövde |
| `small` | 13–14px | Filtre seçenekleri, dipnotlar |
| `mega-label` | 11px / 400, gri | Mega menü sütun başlığı ("Keşfet", "Daha fazlası") |

## 5. Butonlar

| Tür | Görünüm |
|---|---|
| Birincil | Yeşil zemin, koyu (#1a1a1a) metin, 0 radius, ~60–64px yükseklik, yatay ~22px dolgu, 17px. Mobilde tam genişlik. |
| İkincil | Açık gri zemin (#ebebeb), koyu metin, aynı boyut ("Ürünü İncele", "Siparişi Düzenle") |
| Koyu | #333 zemin, beyaz metin, tam genişlik ("Ürün Seçin") |
| Metin linki | Altı çizili, koyu ("Alışverişe devam edin.", "Ürünü İncele") |
| Ok linki | "Satın al →" ve "→ Daha fazlasını keşfedin" |
| İkon butonu | Daire içinde ok (karusel ileri), gri yarı saydam, ~44px |

## 6. Hover / animasyon gözlemleri

- **Ana menü hover:** Öğe altı çizili + arka plan koyu gri (#2b2b2b) olur; aynı anda tam genişlikte mega menü paneli **anında** (yaklaşık 0–150ms) iner. Hover çıkışında kapanır. Her öğenin yanında klavye için ayrı "sub-menu" butonu var (erişilebilirlik).
- **Mega menü:** Kahraman alanının üstüne biner (sayfayı itmez); arka planı karartma (overlay) yok.
- **Arama:** Header'daki kutuya tıklayınca **tam ekran siyah katman** açılır; içinde çok büyük (~56px, 300) yazı alanı, alt çizgi, sağda büyük büyüteç, sağ üstte X. Altında "En Çok Arananlar" listesi (altı çizili beyaz linkler).
- **Kategori kahramanı:** Otomatik oynayan döngü video + sağ altta yuvarlak "duraklat" butonu.
- **PDP:** Sayfa kaydırıldığında sağ altta **yapışkan "Sepete Ekle" kutusu** (ürün adı + fiyat + taksit notu + yeşil buton) ve üstünde mavi kupon şeridi (X ile kapatılabilir).
- **Karuseller:** Yatay kaydırma, sağda daire ok butonu; ürün yorumlarında nokta (dot) sayfalama.
- **Akordeonlar:** Filtre grupları, SSS, "Kutu içeriği", sepet bilgi sekmeleri, mobil footer: sağda chevron (aşağı/yukarı) döner.
- Sayfa geçişleri: Klasik tam sayfa yüklemesi (SPA geçiş animasyonu yok).

## 7. Responsive davranış (500px görünüm)

- Header tek satır: hamburger · logo · arama kutusu (esnek genişlik) · sepet. Üst yardımcı şerit gizlenir.
- Kahraman: metin üstte, görsel altta (dikey istif). Yeşil buton tam genişlik.
- Kategori karuseli: ~120px kartlar, yatay kaydırma.
- **Mobil menü:** Header altından açılan tam ekran **siyah panel**; büyük altı çizili satırlar + sağda chevron; alt kısımda yardımcı linkler. Hamburger X'e dönüşür.
- Footer: 4 kolon başlığı **akordeona** dönüşür.
- Geri bildirim anketi modali (beyaz kart, siyah başlık şeridi, mor buton) zaman zaman açılıyor — üçüncü taraf; projeye **alınmayacak**.

## 8. Erişilemeyen / doğrulanamayan alanlar

Talimat gereği bu alanlar hakkında **tahmin yürütülmedi**; projede ders gereksinimi olarak, sitenin genel görsel diliyle tasarlanacak ve README'de "referansta karşılığı yok" diye işaretlenecek:

| Alan | Durum |
|---|---|
| Kullanıcı girişi / kayıt / hesabım / siparişlerim / adreslerim / favoriler | Header'da hesap ikonu **yok**. Olası giriş adresi denendi → **403 Access denied** (site bu tarayıcıyı reddetti). Gözlem yapılamadı. |
| Mini sepet (drawer) | Sepet ikonu doğrudan `/checkout/cart/` sayfasına gidiyor; açılır mini sepet **gözlenmedi**. |
| Canlı arama önerileri | Yazarken öneri listesi değişmedi; yalnızca statik "En Çok Arananlar" gözlendi. |
| Hızlı ürün önizleme | Gözlenmedi. |
| Ödeme adımı 2 ve sipariş onayı | 1. adım (Teslimat Bilgileri) görüldü; form doldurulmadığı için 2. adım ve onay ekranı görülmedi. |
| Favoriler | Sitede favori/istek listesi özelliği gözlenmedi. |
| Gerçek 390/360px ve 1920px görünüm | Tarayıcı aracı en az 500px'e izin verdi; 390/360px davranışı 500px gözleminden türetilecek. |
