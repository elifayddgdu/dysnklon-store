// Kategori ürün sayılarını referans sitedeki sayılara eşitler (REFERENCE-ANALYSIS.md, 24.12.2026):
// süpürge 20, saç cihazı 20, saç bakım ürünü 24, saç aksesuarı 86, ağız 9, hava 11, filtre 17, aydınlatma 2.
// Ürün adları ve görseller özgündür. Ana katalog ve aksesuar üretiminden sonra çalışır; tekrar çalıştırmak güvenlidir.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const read = (n) => JSON.parse(readFileSync(path(`server-api/src/data/${n}.json`), 'utf8'))
const write = (n, d) => writeFileSync(path(`server-api/src/data/${n}.json`), `${JSON.stringify(d, null, 2)}\n`)
mkdirSync(path('app/public/images/extra'), { recursive: true })

// ---------- fazla ürünler çıkarılır ----------
const REMOVE = new Set(
  [4, 6, 8, 10, 12, 14, 16, 19, 21, 23, 25, 27, 29, 33, 35, 36, 37, 56, 63, 64, 68, 70, 76, 78, 79, 81, 85, 86, 87, 89, 90]
    .map((n) => `vx-${String(n).padStart(3, '0')}`),
)
const products = read('products').filter((p) => !REMOVE.has(p.id) && !p.id.startsWith('vx-m'))
for (const p of products) {
  const left = (p.variants ?? []).filter((v) => !REMOVE.has(v.productId))
  if (left.length === (p.variants ?? []).length) continue
  p.variants = left
  p.colorCount = left.length + 1
  p.colors = [p.color, ...left.map((v) => v.label)]
}

// ---------- çizimler ----------
const rect = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const D = '#2a2c31', M = '#8d9299', L = '#c9cdd2'
const range = (n) => Array.from({ length: n }, (_, i) => i)
const SHAPES = {
  bottle: (a, b) => rect(160, 110, 80, 220, 20, b) + rect(182, 72, 36, 44, 7, D) + rect(174, 190, 52, 70, 4, '#fff') + rect(182, 204, 36, 6, 3, a),
  mini: (a, b) => rect(170, 180, 60, 140, 18, b) + rect(186, 148, 28, 36, 6, D) + rect(180, 232, 40, 44, 3, '#fff') + rect(186, 242, 28, 5, 2, a),
  oil: (a, b) => rect(148, 190, 104, 130, 26, b) + rect(178, 138, 44, 56, 10, a) + rect(170, 232, 60, 44, 4, '#fff'),
  jar: (a, b) => rect(130, 200, 140, 120, 30, b) + rect(122, 166, 156, 42, 14, a) + rect(164, 240, 72, 40, 4, '#fff'),
  tube: (a, b) => `<path d="M158 70 H242 L226 300 H174 Z" fill="${b}"/>` + rect(172, 300, 56, 38, 6, D) + rect(178, 150, 44, 80, 4, '#fff') + rect(186, 166, 28, 5, 2, a),
  barrel: (a) => rect(182, 60, 36, 210, 18, a) + rect(188, 66, 24, 30, 10, D) + rect(174, 270, 52, 70, 8, D) + range(6).map((i) => rect(184, 112 + i * 24, 32, 4, 2, '#fff')).join(''),
  brush: (a) => rect(168, 60, 64, 160, 30, D) + range(7).map((i) => rect(176 + i * 8, 76, 3, 128, 1, L)).join('') + rect(186, 214, 28, 130, 12, a),
  comb: (a) => rect(90, 150, 220, 40, 14, a) + range(18).map((i) => rect(100 + i * 11.6, 188, 5, 70, 2, D)).join(''),
  diffuser: (a) => `<path d="M110 160 H290 L250 250 H150 Z" fill="${M}"/>` + rect(160, 248, 80, 60, 10, D) + range(7).map((i) => rect(122 + i * 25, 112, 10, 52, 5, a)).join(''),
  nozzle: (a) => `<path d="M130 120 H270 L245 250 H155 Z" fill="${D}"/>` + rect(155, 248, 90, 60, 10, a) + rect(150, 130, 100, 8, 4, M),
  clip: (a) => [0, 1, 2].map((i) => `<g transform="translate(${130 + i * 68} 200) rotate(${-14 + i * 10})">${rect(-8, -110, 16, 220, 8, a)}${rect(6, -90, 12, 190, 6, D)}${circle(2, 30, 14, M)}</g>`).join(''),
  stand: (a) => rect(130, 320, 140, 24, 10, D) + rect(192, 100, 16, 224, 8, M) + rect(146, 100, 108, 20, 10, a) + circle(200, 110, 26, D) + circle(200, 110, 14, '#fff'),
  bag: (a, b) => `<path d="M165 130 C165 80 235 80 235 130" fill="none" stroke="${D}" stroke-width="10"/>` + rect(96, 130, 208, 170, 30, b) + rect(96, 178, 208, 7, 3, a) + rect(178, 196, 44, 14, 6, D),
  box: (a, b) => rect(90, 140, 220, 160, 16, b) + rect(90, 140, 220, 42, 14, D) + rect(176, 170, 48, 24, 6, a),
  mat: (a, b) => rect(80, 130, 240, 180, 22, D) + rect(98, 148, 204, 144, 14, b) + range(6).map((i) => rect(112 + i * 32, 164, 12, 112, 6, a)).join(''),
  cloth: (a, b) => `<path d="M100 130 L290 110 L310 290 L120 310 Z" fill="${b}"/><path d="M290 110 L230 160 L310 290 Z" fill="${a}" opacity=".6"/>`,
  filter: (a) => rect(146, 90, 108, 210, 20, L) + range(12).map((i) => rect(154 + i * 8, 108, 4, 178, 2, M)).join('') + `<ellipse cx="200" cy="90" rx="54" ry="14" fill="${a}"/>` + rect(146, 292, 108, 22, 8, D),
  remote: (a) => rect(160, 80, 80, 240, 38, D) + circle(200, 130, 16, a) + range(3).flatMap((i) => [circle(184, 190 + i * 36, 9, L), circle(216, 190 + i * 36, 9, L)]).join(''),
}
const COLORS = [
  ['siyah-nikel', 'Siyah/Nikel', '#a7abb0', '#2a2c31'], ['seramik-pembe', 'Seramik pembe', '#b98a6b', '#efc4bf'],
  ['murdum-bakir', 'Mürdüm/Bakır', '#c47f4f', '#4a2a3f'], ['lacivert-kobalt', 'Lacivert/Kobalt', '#2f5fd0', '#1b2a4a'],
  ['tas-yesil', 'Taş/Adaçayı', '#7a9a7e', '#d8d3c8'], ['kirmizi', 'Kırmızı kadife', '#d4a373', '#7e1a2a'],
]
function image(shape, c) {
  const file = `${shape}-${COLORS[c][0]}.svg`
  writeFileSync(path(`app/public/images/extra/${file}`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f3f3f3"/>${SHAPES[shape](COLORS[c][2], COLORS[c][3])}</svg>\n`)
  return `/images/extra/${file}`
}

const slug = (s) => s.toLocaleLowerCase('tr-TR').replace(/[ığüşöç]/g, (c) => ({ ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' })[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
let n = 0
function add(categorySlug, subcategorySlug, brandSlug, name, shape, c, price, description, extra = {}) {
  n += 1
  const id = `vx-m${String(n).padStart(3, '0')}`
  const color = COLORS[c][1]
  const full = `DYSNKLON ${name}`
  products.push({
    id, code: `${610000 + n * 41}-01`, name: full, model: name, slug: `${slug(name)}-${id}`,
    shortDescription: description, description: `${full}. ${description}`, highlights: [description],
    categorySlug, subcategorySlug, brandSlug, price, salePrice: null,
    images: [{ src: image(shape, c), alt: full, credit: 'Özgün SVG çizim (DYSNKLON projesi)' }],
    specs: [{ label: 'Renk', value: color }, { label: 'Garanti', value: '2 yıl' }], boxContents: [name],
    rating: 0, reviewCount: 0, stock: 10 + ((n * 23) % 90), featured: false, isNew: false, badges: [],
    color, colorCount: 1, colors: [color], variants: [], tags: [],
    createdAt: new Date(Date.UTC(2026, 4, 15) - n * 3600000).toISOString(),
    ...extra,
  })
}

// ---------- saç şekillendirme: +2 (toplam 8) ----------
add('sac-bakimi', 'sac-sekillendirme', 'aeris', 'Aeris Smooth saç şekillendirme fırçası (Seramik pembe)', 'brush', 1, 12999, 'Kuruturken saçı tarar ve yumuşak bir fön görünümü verir.')
add('sac-bakimi', 'sac-sekillendirme', 'aeris', 'Aeris Wrap Co Kıvırcık+Bukleli şekillendirme seti (Kırmızı kadife)', 'barrel', 5, 36999, 'Bukleli saçlar için difüzör ve geniş başlıklarla gelir.')

// ---------- saç bakım ürünleri: +20 (toplam 24) ----------
const CARE = [
  ['Aeris Silk nemlendirici saç yağı (30 ml)', 'oil', 2, 1499, 'Kuru uçlara parlaklık kazandıran hafif yağ.'],
  ['Aeris Silk durulanmayan bakım spreyi (165 ml)', 'bottle', 2, 1899, 'Dolaşmış saçları açmayı kolaylaştırır.'],
  ['Aeris Silk durulanmayan bakım spreyi mini boy (50 ml)', 'mini', 2, 799, 'Seyahat boyu bakım spreyi.'],
  ['Aeris Silk besleyici saç maskesi (200 ml)', 'jar', 2, 1699, 'Haftalık yoğun bakım maskesi.'],
  ['Aeris Silk ikili bakım seti', 'box', 2, 2999, 'Saç yağı ve bakım spreyi bir arada.'],
  ['Aeris Flex şekillendirme spreyi (165 ml)', 'bottle', 4, 1799, 'Sertleştirmeden esnek tutuş sağlar.'],
  ['Aeris Flex şekillendirme spreyi mini boy (50 ml)', 'mini', 4, 749, 'Çantada taşınacak boy.'],
  ['Aeris Flex şekillendirme sonrası serum (100 ml)', 'oil', 4, 1599, 'Biten stili sabitler ve parlaklık verir.'],
  ['Aeris Flex ikili şekillendirme seti', 'box', 4, 2599, 'Sprey ve serum bir arada.'],
  ['Aeris Flex ön bakım kremi düz ve ince telli (100 ml)', 'tube', 1, 1399, 'Düz, ince telli saçlar için şekillendirme öncesi krem.'],
  ['Aeris Flex ön bakım kremi düz ve kalın telli (100 ml)', 'tube', 0, 1399, 'Düz, kalın telli saçlar için şekillendirme öncesi krem.'],
  ['Aeris Flex ön bakım kremi bukleli ve ince telli (100 ml)', 'tube', 3, 1399, 'Bukleli, ince telli saçlar için şekillendirme öncesi krem.'],
  ['Aeris Flex ön bakım kremi bukleli ve kalın telli (100 ml)', 'tube', 5, 1399, 'Bukleli, kalın telli saçlar için şekillendirme öncesi krem.'],
  ['Aeris Root saç derisi serumu (60 ml)', 'oil', 3, 1699, 'Saç derisini ferahlatan durulanmayan serum.'],
  ['Aeris Root arındırıcı şampuan (250 ml)', 'bottle', 3, 899, 'Şekillendirme ürünü kalıntılarını temizler.'],
  ['Aeris Root dengeleyici saç kremi (250 ml)', 'bottle', 0, 899, 'Saçı ağırlaştırmadan yumuşatır.'],
  ['Aeris Root peeling jeli (100 ml)', 'jar', 3, 1199, 'Haftalık saç derisi arındırması için.'],
  ['Aeris Heat ısıdan koruyucu sprey (150 ml)', 'bottle', 5, 999, 'Fön ve düzleştirici öncesi kullanılır.'],
  ['Aeris Heat ısıdan koruyucu sprey mini boy (50 ml)', 'mini', 5, 499, 'Seyahat boyu ısı koruyucu.'],
  ['Aeris Bakım başlangıç seti (mini boylar)', 'box', 1, 2299, 'Dört mini ürünle deneme seti.'],
]
CARE.forEach(([name, shape, c, price, desc]) => add('sac-bakimi', 'sac-bakim-urunleri', 'aeris', name, shape, c, price, desc))

// ---------- ağız bakımı: +5 (2 cihaz + 2 başlık + 5 macun/su = 9) ----------
const ORAL = 'dis-macunu-agiz-suyu'
add('agiz-bakimi', ORAL, 'dentra', 'Dentra köpürmeyen diş macunu 75 ml (Nane)', 'tube', 4, 499, 'Günlük kullanım için köpürmeyen formül.')
add('agiz-bakimi', ORAL, 'dentra', 'Dentra hassas diş macunu 75 ml (Nane)', 'tube', 3, 599, 'Hassas dişler için yumuşak formül.')
add('agiz-bakimi', ORAL, 'dentra', 'Dentra köpürmeyen diş macunu 75 ml (Zencefil ve nane)', 'tube', 5, 499, 'Zencefil aromalı köpürmeyen formül.')
add('agiz-bakimi', ORAL, 'dentra', 'Dentra ağız bakım suyu 400 ml (Nane)', 'bottle', 4, 499, 'Ağız duşuyla kullanıma uygun.')
add('agiz-bakimi', ORAL, 'dentra', 'Dentra ağız bakım suyu 400 ml (Zencefil ve nane)', 'bottle', 5, 499, 'Ağız duşuyla kullanıma uygun.')

// ---------- saç aksesuarları: +83 (toplam 86) ----------
const HAIR_ACC = [
  ['20 mm bukle başlığı', 'barrel', 1999], ['30 mm uzun bukle başlığı', 'barrel', 2199], ['40 mm bukle başlığı', 'barrel', 1999],
  ['Konik bukle başlığı', 'barrel', 1999], ['Yumuşak şekillendirme fırçası', 'brush', 1699], ['Sert şekillendirme fırçası', 'brush', 1699],
  ['Yuvarlak hacim fırçası', 'brush', 1599], ['Saç açma tarağı', 'comb', 699], ['Geniş dişli tarak', 'comb', 599],
  ['Difüzör başlığı', 'diffuser', 2499], ['Odaklı şekillendirme başlığı', 'nozzle', 1999], ['Hızlı kurutma başlığı', 'nozzle', 1799],
  ['Yumuşak kurutma başlığı', 'diffuser', 1799], ['Kesit klipsi seti (3 adet)', 'clip', 399], ['Cihaz standı', 'stand', 2299],
  ['Saklama kutusu', 'box', 2499], ['Seyahat kılıfı', 'bag', 1499], ['Isıya dayanıklı mat', 'mat', 899],
]
// Referansta stokta olmayan 40 saç aksesuarının türleri: [ad, çizim, fiyat, adet]
const HAIR_OUT = [
  ['Difüzör başlığı', 'diffuser', 2499, 4], ['Dalga+Bukle difüzörü', 'diffuser', 2499, 2], ['Hızlı kurutma başlığı', 'nozzle', 1799, 2],
  ['Yumuşak kurutma başlığı', 'diffuser', 1799, 3], ['Odaklı şekillendirme başlığı', 'nozzle', 1999, 3], ['Saç şekillendirme hediye seti', 'box', 3999, 1],
  ['Fön fırçası ve tarak seti', 'brush', 2999, 1], ['30 mm uzun bukle başlığı', 'barrel', 2199, 2], ['30 mm bukle başlığı', 'barrel', 1999, 2],
  ['20 mm bukle başlığı', 'barrel', 1999, 1], ['Saç açma tarağı', 'comb', 699, 2], ['Geniş dişli tarak', 'comb', 599, 2],
  ['Küçük yuvarlak fırça', 'brush', 1999, 1], ['Yuvarlak hacim fırçası', 'brush', 1599, 3], ['Büyük yuvarlak fırça', 'brush', 1999, 4],
  ['Saklama kutusu', 'box', 3299, 2], ['Küçük saklama kutusu', 'box', 2499, 2], ['Filtre kapağı', 'filter', 599, 1],
  ['Yumuşak şekillendirme fırçası', 'brush', 1699, 1], ['45 mm fön fırçası', 'brush', 1999, 1],
]
const outItems = HAIR_OUT.flatMap(([name, shape, price, count]) => Array.from({ length: count }, () => [name, shape, price, 0]))
const used = new Map()
for (let i = 0, inStock = 0; i < 83; i += 1) {
  const soldOut = i % 2 === 0 && outItems.length > 0
  const [name, shape, price] = soldOut ? outItems.shift() : HAIR_ACC[inStock++ % HAIR_ACC.length]
  const seen = used.get(name) ?? 0
  used.set(name, seen + 1)
  const c = (name.length + seen) % COLORS.length
  add('aksesuar', 'sac-bakim-aksesuarlari', 'aeris', `Aeris ${name} (${COLORS[c][1]})`, shape, c, price, 'Aeris saç bakım cihazlarıyla kullanım için.', soldOut ? { stock: 0 } : {})
}

// ---------- yedek filtre ve kumandalar: +14 (toplam 17) ----------
const FILTERS = [
  ['Compact elektrostatik filtre', 'filter', 0, 3299], ['Compact aktif karbon filtre', 'filter', 3, 1999],
  ['Tower birleşik HEPA ve karbon filtre', 'filter', 4, 3899], ['Big Quiet HEPA H13 filtre', 'filter', 3, 6999],
  ['Big Quiet karbon filtre', 'filter', 0, 5999], ['Hot+Cool cam elyaf HEPA filtre', 'filter', 5, 3299],
  ['Humid+ nemlendirme filtresi', 'filter', 1, 2299],
  ['Tower uzaktan kumanda (Siyah/Nikel)', 'remote', 0, 1199], ['Hot+Cool uzaktan kumanda (Lacivert/Kobalt)', 'remote', 3, 1199],
  ['Hot+Cool uzaktan kumanda (Kırmızı kadife)', 'remote', 5, 1199], ['Humid+ uzaktan kumanda (Mürdüm/Bakır)', 'remote', 2, 1199],
  ['Big Quiet uzaktan kumanda (Adaçayı)', 'remote', 4, 1199], ['Compact uzaktan kumanda (Seramik pembe)', 'remote', 1, 1199],
  ['Breeze uzaktan kumanda (Siyah/Nikel)', 'remote', 0, 999],
]
FILTERS.forEach(([name, shape, c, price]) => add('aksesuar', 'filtreler', 'purea', `Purea ${name}`, shape, c, price, 'Purea hava cihazları için yedek parça.'))

// ---------- alt kategori sayfaları ve filtreler (referans: kablosuz 12, ıslak zemin 6) ----------
const byId = Object.fromEntries(products.map((p) => [p.id, p]))
const addTags = (p, ...tags) => (p.tags = [...new Set([...p.tags, ...tags])])
const x5 = byId['vx-009']
x5.model = 'Cyclon X5 Aqua'
x5.name = `DYSNKLON ${x5.model} kablosuz süpürge (${x5.color})`
x5.slug = 'cyclon-x5-aqua-gumus-mor'
x5.images.forEach((i, n) => (i.alt = n ? `${x5.name} – görsel ${n + 1}` : x5.name))
addTags(x5, 'kullanim:islak', 'liste:islak-zemin-temizleyici')
const slim = byId['vx-007']
slim.tags = slim.tags.filter((t) => t !== 'sure:60')
addTags(slim, 'sure:50')
slim.highlights = slim.highlights.map((h) => h.replace('60 dakika', '50 dakika'))
slim.specs = slim.specs.map((s) => ({ ...s, value: s.value.replace('60 dakika', '50 dakika') }))
byId['vx-034'].contentsNote = '1 ana temizleme başlığı ve 2 aksesuar'
for (const p of products.filter((x) => x.categorySlug === 'supurge')) {
  if (p.subcategorySlug === 'kablosuz-supurge') addTags(p, 'tip:kablosuz')
  if (p.subcategorySlug === 'el-supurgesi') addTags(p, 'tip:el', 'liste:kablosuz-supurge')
  if (p.subcategorySlug === 'islak-kuru-supurge') addTags(p, 'tip:islak-kuru', 'liste:kablosuz-supurge', 'liste:islak-zemin-temizleyici')
  if (p.tags.includes('teknoloji:hepa')) addTags(p, 'kullanim:filtre')
  if (p.tags.includes('teknoloji:hepa') && p.tags.includes('kullanim:evcil')) addTags(p, 'kullanim:alerjen')
  if (p.tags.includes('kullanim:hizli') || p.tags.includes('kullanim:sert-zemin')) addTags(p, 'kullanim:acik-mutfak')
}
write('products', products)

// ---------- bağlı veriler ----------
write('reviews', read('reviews').filter((r) => !REMOVE.has(r.productId)))
write('campaigns', read('campaigns').map((c) => ({ ...c, productIds: c.productIds.filter((id) => !REMOVE.has(id)) })))

const categories = read('categories').filter((c) => c.slug !== ORAL)
const heads = categories.find((c) => c.slug === 'yedek-baslik')
categories.push({
  ...heads, id: `cat-${ORAL}`, slug: ORAL, name: 'Diş macunu ve ağız bakım suyu', description: 'Günlük ağız bakımı için macun ve bakım suları.',
  image: { src: '/images/extra/tube-tas-yesil.svg', alt: 'Diş macunu ve ağız bakım suyu', credit: heads.image.credit }, order: 27, filterGroups: [],
})
const option = (value, label) => ({ value, label })
const USE = [['filtre', 'Gelişmiş filtreleme'], ['alerjen', 'Alerjenleri yakalama'], ['sert-zemin', 'Sert zeminler'], ['acik-mutfak', 'Açık mutfak'], ['evcil', 'Evcil hayvanlı evler için'], ['derin', 'Derinlemesine temizlik'], ['islak', 'Islak temizlik'], ['hizli', 'Hızlı ve pratik temizlik']]
for (const c of categories.filter((x) => x.parentSlug === 'supurge')) {
  c.filterGroups = c.filterGroups.filter((g) => g.key !== 'tip')
  for (const g of c.filterGroups) {
    if (g.key === 'kullanim') g.options = USE.map(([v, l]) => option(`kullanim:${v}`, l))
    if (g.key === 'sure') g.options = [30, 50, 60, 70].map((n) => option(`sure:${n}`, `${n} dakika`))
  }
  if (c.slug === 'kablosuz-supurge') c.filterGroups.unshift({ key: 'tip', label: 'Tip', options: [option('tip:kablosuz', 'Kablosuz süpürge'), option('tip:el', 'El süpürgesi'), option('tip:islak-kuru', 'Islak kuru kablosuz süpürge')] })
}
write('categories', categories)

const count = (f) => products.filter(f).length
console.log(`match-counts: toplam ${products.length}; süpürge ${count((p) => p.categorySlug === 'supurge')}, saç ${count((p) => p.categorySlug === 'sac-bakimi')}, ağız ${count((p) => p.categorySlug === 'agiz-bakimi')}, hava ${count((p) => p.categorySlug === 'hava-kalitesi')}, aydınlatma ${count((p) => p.categorySlug === 'aydinlatma')}, aksesuar ${count((p) => p.categorySlug === 'aksesuar')}`)

await import('./stock-filters.mjs')
