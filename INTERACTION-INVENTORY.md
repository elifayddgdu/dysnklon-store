# INTERACTION-INVENTORY.md — Etkileşim Envanteri

Durum: **G** = referansta gözlendi · **Y** = referansta yok/erişilemedi, ders gereksinimi olarak eklenecek.

## 1. Navigasyon

| Etkileşim | Tetik | Davranış | Klavye / erişilebilirlik | Durum |
|---|---|---|---|---|
| Mega menü | Ana menü öğesine hover | Öğe altı çizili + koyu gri zemin; tam genişlik koyu panel header'ın altından açılır, içeriğin üstüne biner; hover bitince kapanır (≈150ms gecikme ile titreme önleme) | Yanındaki "sub-menu" butonuna Enter/Space ile aç; ESC kapatır; Tab panel içinde gezinir | G |
| Mobil menü | Hamburger (≤1023px) | İkon X'e döner; header altından tam ekran siyah panel; satırlar chevron'lu akordeon; içerideki alt linkler | `aria-expanded`, odak kapanı, ESC | G |
| Atla linki | Tab ilk odak | "Gezinmeyi atla" → `#maincontent` | – | G |
| Breadcrumb | Tıklama | Üst seviyeye gider | `nav aria-label` | G |
| Kategori karuseli | Daire ok / sürükleme | Yatay kaydırma, sonda ok gizlenir | Ok tuşları | G |

## 2. Arama

| Etkileşim | Davranış | Durum |
|---|---|---|
| Header arama kutusu tıklama | Tam ekran siyah katman açılır, büyük input otomatik odaklanır, body kaydırma kilitlenir | G |
| Boş durum | "En Çok Arananlar" listesi (8 link) | G |
| Yazarken | Sağda ⊗ "Temizle" butonu belirir | G |
| Canlı öneriler | 300ms debounce → `/api/search/suggestions` → ürün + kategori önerileri (klavye ↑↓ ile seçim) | **Y** (referansta yalnızca statik liste) |
| Gönder (Enter / büyüteç) | `/search?q=` sonuç sayfası | G |
| Kapat | X, ESC | G (X) |
| Sonuç sayfası sayfalama | Sayfa numarası butonları | G |

## 3. Ürün listeleme

| Etkileşim | Davranış | Durum |
|---|---|---|
| "Filtreleri gizle/göster" | Sol paneli daraltır, ızgara genişler (3→4 sütun) | G |
| Filtre akordeonu | Grup başlığı chevron ile aç/kapa | G |
| Checkbox filtre | URL query güncellenir, liste yeniden yüklenir, seçili sayısı başlıkta | G (UI) |
| Stok anahtarı | Stokta olmayanları gizler | G |
| Renk filtresi | Link tabanlı (`?product_color=`) | G |
| Sırala | Açılır liste: En yeni, Fiyat artan/azalan, Puan | G (UI) |
| Karşılaştır | Kart altı checkbox; 2–3 seçimde alt karşılaştırma çubuğu | G (checkbox) / Y (çubuk) |
| Mobil filtre | Alttan açılan çekmece + "Uygula" | Y (≤500px gözlenmedi) |
| Hızlı önizleme | Kart hover'da "Hızlı bak" → modal | **Y** |
| Favori kalp | Kart köşesinde (girişliyse Firestore) | **Y** |

## 4. Ürün detay

| Etkileşim | Davranış | Durum |
|---|---|---|
| Küçük resim tıklama | Ana görsel değişir; seçili çerçeve | G |
| Ana görsel önceki/sonraki | Karusel | G |
| Görsel büyütme | Tıklayınca tam ekran yakınlaştırma modalı | **Y** |
| Model seçici | Segment link → varyant ürüne gider | G |
| Sepete Ekle | Referans: hediye seçimi ara sayfasına yönlendirir. Proje: hediye kampanyalı üründe ara sayfa, diğerlerinde toast + mini sepet | G / Y |
| Yapışkan sepet kutusu | Ana buton görünümden çıkınca sağ altta belirir; kupon şeridi X ile kapanır | G |
| "Birlikte al" | Paketi tek tıkla sepete ekler, paket indirimi uygular | G |
| Yorum karuseli | Önceki/sonraki + nokta | G |
| Özellikler karuseli → çapa | Sayfa içi yumuşak kaydırma | G |
| Kutu içeriği öğesi | Tıklama (açıklama) | G |
| Video duraklat | Otomatik oynatma döngüsünü durdurur | G |

## 5. Sepet / Ödeme

| Etkileşim | Davranış | Durum |
|---|---|---|
| Miktar + | Artırır (stok sınırı) | G |
| Miktar çöp kutusu (1 adet iken) / – | 1'de çöp kutusu → onay penceresi → kaldır; >1'de "–" | G (çöp) |
| Kutu içeriği akordeonu | Aç/kapa | G |
| İndirim kodu "+" | Input + Uygula açılır; geçerli kodda indirim satırı | G (UI) |
| Bilgi akordeonları | Taksit, garanti vb. | G |
| Alışverişi tamamla | `/checkout` (girişsizse giriş modalı / `auth` middleware) | G |
| Sepeti temizle | Onay penceresi | **Y** |
| Sepeti kaydet | Girişli kullanıcıda Firestore `carts/{uid}` senkron | **Y** |
| İl → İlçe | İl seçilince ilçe listesi etkinleşir | G |
| Telefon öneki | "+90 5" sabit önek | G |
| Adım geçişi | ① tamamlanınca özet satırına daralır, ② açılır | G (① görüldü) |
| Kayıtlı adres seçimi + ekle/düzenle modalı | – | **Y** |
| Ödeme (simülasyon) | Kart formu **yok**; "Kapıda ödeme (simülasyon)", "Havale (simülasyon)", "Kredi kartı (demo — bilgi istenmez)" seçenekleri; 1.5s sahte işlem → sipariş oluşturma | **Y** |
| Sipariş onayı | Sipariş numarası (ör. `VX-20261220-4821`), özet, "Siparişlerim" linki | **Y** |

## 6. Hesap (tamamı Y)

Giriş modalı/sayfası, kayıt, şifre sıfırlama e-postası (Firebase), çıkış, profil güncelleme, sipariş listesi + durum rozeti (Hazırlanıyor / Kargoda / Teslim edildi), sipariş detayı, adres CRUD (modal), favoriler listesi.

## 7. Genel UI

| Etkileşim | Davranış | Durum |
|---|---|---|
| Çerez bandı | Alt tam genişlik; "Ayarlar" + "Kabul etmeden devam et" | G |
| USP öğesi tıklama | Bilgi penceresi (ücretsiz kargo / iade / taksit / garanti detayları) | G (buton) |
| Toast bildirimleri | Sepete eklendi, favoriye eklendi, hata mesajları (Türkçe) | **Y** |
| Onay pencereleri | Ürün sil, sepeti temizle, adres sil, çıkış | **Y** |
| Modal standartları | ESC kapatır · dış tıklama kapatır · odak kapanı · açılışta ilk odaklanabilir öğe · kapanışta tetikleyiciye geri odak · `role="dialog" aria-modal="true"` · body scroll kilidi | – |
| Sayfa Başına Dön | SSS sonunda | G |
| Geri bildirim anketi, AI asistan balonu | Üçüncü taraf — **alınmayacak** | G |
