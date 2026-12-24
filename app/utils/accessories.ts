import type { FaqItem } from '~/types/ui'

export const accessoryTabs = [
  { label: 'Tümü', tag: '' },
  { label: 'Başlıklar ve aksesuarlar', tag: 'tur:baslik' },
  { label: 'Aksesuar setleri', tag: 'tur:set' },
  { label: 'Bataryalar, şarj aletleri ve üniteler', tag: 'tur:guc' },
  { label: 'Yedek parçalar', tag: 'tur:parca' },
]

export const accessoryFaq: FaqItem[] = [
  { q: 'Tüm DYSNKLON süpürge aksesuarları her modelle uyumlu mudur?', a: 'Hayır. Her ürün kartında uyumlu cihazlar listelenir. Cihaz kodunuzu filtreden seçerek yalnızca size uygun aksesuarları görebilirsiniz.' },
  { q: 'Halı ve koltuklardan evcil hayvan tüylerini temizlemek için en iyi aksesuar hangisidir?', a: 'Dolanma önleyici mini başlık koltuk ve merdivenlerde, evcil hayvan bakım seti ise tüy temizliğinde kullanışlıdır.' },
  { q: 'DYSNKLON süpürge aksesuarlarını makineme nasıl takarım?', a: 'Aksesuarı gövdeye veya boruya, “klik” sesini duyana kadar itin. Çıkarmak için bağlantı düğmesine basıp çekin.' },
  { q: 'DYSNKLON süpürge ile sert zeminleri temizlemek için en iyi aksesuar hangisidir?', a: 'Sert zemin başlığı ve optik silindir temizleme başlığı parke ve seramik için tasarlanmıştır.' },
  { q: 'Merdivenleri temizlemek için en iyi DYSNKLON başlığı hangisidir?', a: 'Mini motorlu başlık, küçük gövdesi sayesinde basamaklarda rahat kullanılır.' },
  { q: 'Yatakları temizlemek için hangi DYSNKLON başlığını kullanmalıyım?', a: 'Döşeme başlığı veya mini motorlu başlık yatak yüzeyleri için uygundur. Başlığın temiz ve kuru olmasına dikkat edin.' },
  { q: 'Hassas yüzeylerin tozunu almak için en iyi DYSNKLON aksesuarı hangisidir?', a: 'Yumuşak toz alma fırçası ekran, raf ve dekoratif eşyalar için uygundur.' },
]
