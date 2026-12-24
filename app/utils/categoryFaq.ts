import type { FaqItem } from '~/types/ui'

/** Kategori sayfalarındaki sorular (referansta soru bölümü olan sayfalar); yanıtlar özgündür. */
const dust = { q: 'Hava temizleyiciler tozları temizlemeye yardımcı olur mu?', a: 'Havada asılı kalan toz parçacıklarını yakalamaya yardımcı olurlar. Yüzeylere çökmüş toz için süpürge ve toz alma gerekir.' }
const purifier = { q: 'Hava temizleyici ne yapar?', a: 'Odadaki havayı filtreden geçirerek parçacıkları, karbon filtreli modellerde ise bazı kokuları ve gazları azaltır.' }

export const categoryFaq: Record<string, FaqItem[]> = {
  'kablosuz-supurge': [
    { q: 'DYSNKLON kablosuz süpürgem için nereden yedek batarya satın alabilirim?', a: 'Yedek bataryaları “Süpürge aksesuarları” sayfasından satın alabilirsiniz. Filtreden cihaz kodunuzu seçerek uyumlu bataryayı bulun.' },
    { q: 'Kablosuz süpürgeler, kablolu süpürgeler kadar iyi performansa sahip mi?', a: 'Günlük temizlikte güçlü bir kablosuz model çoğu ev için yeterlidir. Geniş alanları uzun süre kesintisiz temizlemek isteyenler için kablolu modelde şarj sınırı yoktur.' },
  ],
  'sac-duzlestirici': [
    { q: 'DYSNKLON Sleek Air saç düzleştiricimi kuru saçta kullanabilir miyim?', a: 'Evet. Kuru modu şekillendirilmiş saçı tazelemek içindir; nemli saçta ise ıslaktan kuruya modunu kullanın.' },
    { q: 'Yanlışlıkla açık bırakırsam saç düzleştiricim kapanır mı?', a: 'Otomatik duraklatma özelliği, cihaz bir süre hareket algılamadığında ısıtmayı durdurur. Yine de kullanımdan sonra cihazı kapatıp fişini çekin.' },
    { q: 'Filtreyi ne sıklıkla temizlemem gerekir?', a: 'Ayda bir kez veya cihaz uyarı verdiğinde temizlemeniz önerilir. Cihaz kapalı ve soğukken yumuşak bir fırça kullanın.' },
    { q: 'Batarya size ne kadar çalışma süresi sunuyor?', a: 'Kablosuz Sleek Plate modelinde süre seçilen ısıya göre değişir; yüksek ısı bataryayı daha hızlı tüketir. Kablolu modellerde süre sınırı yoktur.' },
  ],
  'sac-bakim-aksesuarlari': [
    { q: 'DYSNKLON Aeris Wrap başlıklarımı nasıl temizlerim?', a: 'Cihazı kapatıp fişini çekin ve başlığın soğumasını bekleyin. Fırça kıllarındaki saçı alın, nemli bir bezle silin ve tamamen kuruduktan sonra kullanın.' },
    { q: 'Yeni DYSNKLON başlıkları eski Aeris Wrap’ler ile uyumlu mudur?', a: 'Uyumluluk başlığa göre değişir. Ürün sayfasını ve “Kullanım şekli” filtresindeki cihaz listesini kontrol edin.' },
    { q: 'DYSNKLON Aeris Wrap Kurutma+Elektriklenmeyi önleyen Flyaway düzleştirici başlığı nasıl kullanırım?', a: 'Saçı kurutmak için başlığı kurutma konumunda kullanın. Saç kuruyunca düzleştirme konumuna çevirip başlığı tutamlar boyunca yukarıdan aşağı indirin.' },
    { q: 'DYSNKLON Aeris Sonic saç kurutma makinesinin bir kutusu var mı?', a: 'Saklama kutuları ve seyahat kılıfları bu sayfada ayrıca satılır.' },
    { q: 'DYSNKLON saç kurutma makinesi standımı nasıl kullanırım?', a: 'Standı düz ve kuru bir zemine koyun. Soğumuş cihazı yuvasına yerleştirin, başlıkları yanındaki yuvalarda saklayın.' },
    { q: 'DYSNKLON Aeris Wrap/Aeris Sonic/Sleek Air cihazımı nereye saklamalıyım?', a: 'Cihaz soğuduktan sonra kuru bir yerde, saklama kutusunda veya standında tutun. Kabloyu cihazın çevresine sıkıca sarmayın.' },
  ],
  filtreler: [
    { q: 'Filtreyi ne sıklıkla değiştirmeliyim?', a: 'Süre kullanım saatine ve hava kalitesine bağlıdır; günde yaklaşık 12 saat kullanımda yılda bir değişim iyi bir ölçüdür. Cihaz uyarı verirse daha erken değiştirin.' },
    { q: 'DYSNKLON hava temizleyici filtreleri nereden satın alınabilir?', a: 'Bu sayfadan, filtrede cihazınızın adını seçerek uyumlu filtreyi satın alabilirsiniz.' },
    dust,
    purifier,
    { q: 'Orijinal DYSNKLON tasarımı filtre kullanmanın faydaları nelerdir?', a: 'Cihaza tam oturur, sızdırmazlığı korur ve filtre ömrü uyarıları doğru çalışır.' },
  ],
  'hava-kalitesi': [
    { q: 'Hava temizleyiciler gerçekten işe yarıyor mu?', a: 'Oda büyüklüğüne uygun, filtresi temiz bir cihaz havadaki parçacıkları azaltır. Havalandırmanın ve kirlilik kaynağını gidermenin yerini tutmaz.' },
    dust,
    { q: 'Hava temizleyiciler gerçekten gerekli mi?', a: 'Her evde şart değildir. Alerjisi olanlar, evcil hayvan besleyenler veya yoğun trafiğe yakın oturanlar daha fazla fayda görebilir.' },
    purifier,
    { q: 'Hava temizleyiciler küfleri temizleyebilir mi?', a: 'Havadaki küf sporlarının bir kısmını yakalayabilirler ancak yüzeydeki küfü yok etmezler. Nem sorununu da ayrıca çözmek gerekir.' },
    { q: 'Hava temizleyiciler evdeki kokuları gidermeye yardımcı olur mu?', a: 'Aktif karbon filtreli modeller birçok kokuyu azaltmaya yardımcı olur. Kokunun kaynağı sürdüğü sürece tamamen kaybolmayabilir.' },
  ],
}
