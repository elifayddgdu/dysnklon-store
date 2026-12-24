// Fiyat listesi: liste ve "sepette" fiyatları referans mağazayla aynıdır (24.12.2026).
// Ürünler kurgusal olduğu için eşleştirme ürün tipine göre yapılır; kupon kodları ve metinler özgündür.
// stock-filters.mjs sonunda çalışır; tekrar çalıştırmak güvenlidir.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const read = (n) => JSON.parse(readFileSync(path(`server-api/src/data/${n}.json`), 'utf8'))
const write = (n, d) => writeFileSync(path(`server-api/src/data/${n}.json`), `${JSON.stringify(d, null, 2)}\n`)
const products = read('products')
const byId = Object.fromEntries(products.map((p) => [p.id, p]))

// id: [liste, sepette, kupon kodu, hediye notu]. "sepette" yoksa ürün kuponsuzdur.
const MAIN = {
  // kablosuz
  'vx-001': [55999, 49999, 'VXCYCLONX9', '13.997 ₺ değerinde temizleme solüsyonu, ışıklı başlık ve ayaklı ünite hediyesiyle.'],
  'vx-002': [55999, 49999, 'VXCYCLONX9', '13.997 ₺ değerinde temizleme solüsyonu, ışıklı başlık ve ayaklı ünite hediyesiyle.'],
  'vx-003': [47999, 43999, 'VXCYCLON9', '12.998 ₺ değerinde ışıklı başlık ve ayaklı ünite hediyesiyle.'],
  'vx-005': [45999, 32999, 'VXCYCLONX7', '6.898 ₺ değerinde detaylı temizlik seti ve mobilya altı adaptörü hediyesiyle.'],
  'vx-007': [35999, 27999, 'VXCYCLONX7S', '4.199 ₺ değerinde detaylı temizlik seti hediyesiyle.'],
  'vx-009': [29999, 17999, 'VXCYCLONX5'],
  'vx-011': [27999, 17999, 'VXCYCLONX5K'],
  'vx-013': [21999, 13999, 'VXCYCLONX3'],
  // ıslak kuru
  'vx-015': [55999, 49999, 'VXCYCLONX9', '13.997 ₺ değerinde temizleme solüsyonu, ışıklı başlık ve ayaklı ünite hediyesiyle.'],
  'vx-017': [42999, 27999, 'VXCYCLONX7A', '10.198 ₺ değerinde detaylı temizlik seti ve ışıklı başlık hediyesiyle.'],
  'vx-018': [29999, 17999, 'VXCYCLONX5A'],
  // robot ve ıslak zemin
  'vx-020': [59999, 39999, 'VXORBITAI'],
  'vx-022': [42999, 29999, 'VXORBIT360'],
  'vx-024': [27999],
  'vx-026': [19999],
  'vx-028': [18999],
  // kablolu ve el
  'vx-030': [24999, 19999, 'VXKONIK'],
  'vx-031': [16999, 14999, 'VXTURBINE'],
  'vx-032': [21999, 16999, 'VXSPHERE'],
  'vx-034': [14999],
  // saç
  'vx-038': [24999], 'vx-039': [24999], 'vx-040': [20999],
  'vx-041': [26999, 16199.4, 'VXAERISR'], 'vx-042': [26999, 16199.4, 'VXAERISR'], 'vx-043': [26999, 16199.4, 'VXAERISR'],
  'vx-044': [14999], 'vx-045': [14999],
  'vx-046': [26999], 'vx-047': [26999], 'vx-048': [26999], 'vx-049': [26999],
  'vx-050': [36999], 'vx-051': [36999], 'vx-m002': [36999], 'vx-m001': [12999],
  'vx-052': [24999], 'vx-053': [24999], 'vx-054': [24999], 'vx-055': [14999],
  // saç bakım ürünleri
  'vx-057': [2699], 'vx-058': [3799], 'vx-059': [2699], 'vx-060': [1499],
  'vx-m003': [2699], 'vx-m004': [3499], 'vx-m005': [1599], 'vx-m006': [2399], 'vx-m007': [2599], 'vx-m008': [3799],
  'vx-m009': [1599], 'vx-m010': [3499], 'vx-m011': [2599], 'vx-m012': [3099], 'vx-m013': [3099], 'vx-m014': [3099],
  'vx-m015': [3099], 'vx-m016': [2999], 'vx-m017': [2899], 'vx-m018': [2799], 'vx-m019': [2399], 'vx-m020': [3299],
  'vx-m021': [1499], 'vx-m022': [1499],
  // ağız bakımı
  'vx-061': [24999], 'vx-062': [24999], 'vx-065': [1499], 'vx-066': [1499],
  'vx-m023': [499], 'vx-m024': [599], 'vx-m025': [499], 'vx-m026': [499], 'vx-m027': [499],
  // hava
  'vx-067': [52999, 46999, 'VXPUREABIG'],
  'vx-069': [37999, 32999, 'VXPUREATWR'],
  'vx-071': [20999, 14999, 'VXPUREACOM'],
  'vx-072': [22999, 15999, 'VXPUREACOM'],
  'vx-073': [20999, 14999, 'VXPUREACOM'],
  'vx-074': [42999, 37999, 'VXPUREAHOT'],
  'vx-075': [34999],
  'vx-077': [42999, 33999, 'VXPUREAHUM'],
  'vx-080': [5999], 'vx-082': [5999], 'vx-083': [5999],
  // aydınlatma
  'vx-084': [31999], 'vx-088': [41999],
  // filtre ve kumanda
  'vx-098': [3299], 'vx-099': [2499], 'vx-100': [3899],
  'vx-m111': [3299], 'vx-m112': [1999], 'vx-m113': [3899], 'vx-m114': [6999], 'vx-m115': [5999], 'vx-m116': [3299],
  'vx-m117': [3299], 'vx-m118': [1199], 'vx-m119': [1199], 'vx-m120': [1199], 'vx-m121': [1199], 'vx-m122': [1199],
  'vx-m123': [1199], 'vx-m124': [1199],
}

// Aksesuarlar ürün tipine göre fiyatlanır; listede olmayan tip mevcut fiyatını korur.
const VACUUM_ACCESSORY = {
  'Yedek batarya': 5999, 'Cyclon Yedek Batarya': 5999, 'Esnek aralık temizleme başlığı': 1199, 'Dar alan uzatma aparatı': 199,
  'Aralık temizleme başlığı': 1199, 'Yukarı erişim adaptörü': 1799,
}
const HAIR_ACCESSORY = [
  [/bukle başlı|bukle şekillendirici/i, 1999], [/dalga.*bukle|bukle.*dalga/i, 2499], [/difüzör/i, 1999],
  [/fırçası ve tarak|fön fırçası \+|fırça.*tarak seti/i, 2499], [/saç açma tarağı/i, 699], [/geniş dişli/i, 1999],
  [/klips/i, 1999], [/hediye seti/i, 5999], [/saklama/i, 3299], [/stant|standı/i, 1799], [/fırça/i, 1999],
]

function apply(p, [price, salePrice, couponCode, giftNote]) {
  p.price = price
  p.salePrice = salePrice ?? null
  p.badges = (p.badges ?? []).filter((b) => b.tone !== 'coupon')
  if (couponCode) {
    p.couponCode = couponCode
    if (!p.badges.some((b) => b.tone === 'exclusive')) p.badges.unshift({ label: 'Kupon fırsatı', tone: 'coupon' })
    p.campaignNote ??= 'Kampanya 31 Aralık (23:59) tarihine kadar geçerlidir ve stoklarla sınırlıdır.*'
  } else {
    delete p.couponCode
    delete p.campaignNote
  }
  if (giftNote) p.giftNote = giftNote
  else {
    delete p.giftNote
    delete p.gifts
  }
}

for (const p of products) {
  if (MAIN[p.id]) apply(p, MAIN[p.id])
  else if (p.subcategorySlug === 'supurge-aksesuarlari') apply(p, [VACUUM_ACCESSORY[p.model] ?? p.price])
  else if (p.subcategorySlug === 'sac-bakim-aksesuarlari') {
    apply(p, [HAIR_ACCESSORY.find(([re]) => re.test(p.model))?.[1] ?? p.price])
  }
}
const missing = Object.keys(MAIN).filter((id) => !byId[id])
if (missing.length) throw new Error(`prices: ürün bulunamadı: ${missing.join(', ')}`)

// Birlikte al fiyatı, iki ürünün güncel liste toplamının %72'sidir.
const campaigns = read('campaigns')
for (const c of campaigns) {
  for (const b of c.bundles ?? []) b.bundlePrice = Math.round(b.productIds.reduce((t, id) => t + byId[id].price, 0) * 0.72)
}
write('campaigns', campaigns)
write('products', products)
console.log(`prices: ${products.length} ürün; kuponlu ${products.filter((p) => p.couponCode).length}`)

await import('./pages.mjs')
