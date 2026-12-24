// Süpürge aksesuarları kataloğu (101 ürün) ve özgün SVG görselleri.
// Ana katalog üretiminden sonra çalışır; tekrar çalıştırmak güvenlidir.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const read = (n) => JSON.parse(readFileSync(path(`server-api/src/data/${n}.json`), 'utf8'))
const write = (n, d) => writeFileSync(path(`server-api/src/data/${n}.json`), `${JSON.stringify(d, null, 2)}\n`)

// ---------- uyumlu cihazlar ----------
const DEVICES = [
  ['mcar', 'Mini Car', 'CMC'], ['mh2', 'Mini H2', 'CMH'], ['x3', 'X3', 'CX3'], ['x5o', 'X5 Origin', 'CX5O'],
  ['x5k', 'X5 Konik', 'CX5K'], ['x5a', 'X5 Aqua', 'CX5A'], ['x7s', 'X7 Slim', 'CX7S'], ['x7d', 'X7 Detect', 'CX7D'],
  ['x7a', 'X7 Aqua', 'CX7A'], ['x9', 'X9', 'CX9'], ['x9abs', 'X9 Absolute', 'CX9B'], ['x9a', 'X9 Aqua', 'CX9A'],
  ['sph', 'Sphere', 'CSP'], ['sphk', 'Sphere Konik', 'CSK'],
].map(([id, name, code]) => ({ id, label: `Cyclon ${name} (${code})` }))
const G = {
  all: DEVICES.slice(2, 12).map((d) => d.id),
  x9: ['x9', 'x9abs', 'x9a'], x7: ['x7s', 'x7d', 'x7a'], x5: ['x5o', 'x5k', 'x5a'], x3: ['x3'],
  sph: ['sph', 'sphk'], mini: ['mcar', 'mh2'], aqua: ['x5a', 'x7a', 'x9a'], x79: ['x7d', 'x7s', 'x9', 'x9abs'],
}

// ---------- çizimler ----------
const rect = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const at = (x, y, r, inner, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`
const D = '#2a2c31', M = '#8d9299', L = '#c9cdd2'
const neck = (a, y = -50) => rect(-13, y, 26, 34, 6, M) + rect(-15, y - 6, 30, 14, 4, a) + rect(-9, y + 26, 18, 14, 4, D)
const stripes = (w) => Array.from({ length: 7 }, (_, i) => `<path d="M${-w / 2 + 12 + i * ((w - 24) / 6) - 6} 0 l12 22" stroke="#fff" stroke-opacity=".4" stroke-width="4"/>`).join('')
const SHAPES = {
  roller: (a) => at(0, 0, 0, neck(a, -56) + rect(-72, -10, 144, 48, 16, D) + rect(-62, 0, 124, 24, 11, a) + at(0, 1, 0, stripes(124))),
  laser: (a) => neck(a, -52) + rect(-66, -8, 132, 40, 14, M) + rect(-58, -2, 116, 16, 8, a) + rect(-58, 20, 116, 8, 4, '#3fc653') + Array.from({ length: 40 }, (_, i) => circle((((i * 0.618) % 1) * 130 - 65).toFixed(1), (40 + ((i * 0.755) % 1) * 20).toFixed(1), 1.4, '#3fc653')).join(''),
  turbine: (a) => at(0, 0, -18, neck(a) + rect(-52, -14, 104, 54, 24, M) + rect(-40, -2, 80, 22, 10, D) + circle(0, 9, 9, a) + rect(-48, 34, 96, 9, 4, D)),
  mini: (a) => at(0, 0, -12, neck(a, -46) + rect(-44, -16, 88, 44, 20, D) + rect(-34, -6, 68, 16, 8, a) + rect(-38, 24, 76, 7, 3, M)),
  crevice: (a) => at(0, 0, 32, rect(-9, -30, 18, 98, 3, L) + `<path d="M-9 66 L9 66 L5 86 L-7 78 Z" fill="${D}"/>` + rect(-13, -62, 26, 36, 6, D) + rect(-13, -36, 26, 8, 2, a)),
  lit: (a) => at(0, 0, 36, rect(-9, -38, 18, 116, 8, a) + rect(-5, 68, 10, 12, 4, '#fff4a8') + rect(-13, -72, 26, 38, 6, M) + rect(-13, -44, 26, 8, 2, D)),
  brush: (a) => neck(a, -40) + `<path d="M-30 -8 H30 L42 22 H-42 Z" fill="${M}"/>` + Array.from({ length: 13 }, (_, i) => `<path d="M${-36 + i * 6} 22 l${(i - 6) * 1.2} 26" stroke="${D}" stroke-width="3.5"/>`).join(''),
  dust: (a) => at(0, 0, -28, rect(-11, -62, 22, 50, 7, M) + rect(-13, -30, 26, 9, 3, a) + `<path d="M-14 -14 L14 -14 L46 40 L-46 40 Z" fill="${L}"/>` + rect(-48, 38, 96, 16, 6, D)),
  upholstery: (a) => neck(a, -40) + `<path d="M-14 -8 H14 L66 10 V30 H-66 V10 Z" fill="${M}"/>` + rect(-68, 26, 136, 12, 5, D),
  adapter: (a) => rect(-16, -72, 32, 54, 8, L) + circle(0, -6, 26, M) + circle(0, -6, 11, D) + at(0, -6, -44, rect(-18, 16, 36, 62, 9, a) + rect(-20, 68, 40, 14, 5, D)),
  dock: (a) => rect(-24, -68, 48, 122, 18, M) + rect(-13, -54, 26, 36, 13, L) + rect(-13, -8, 26, 48, 6, a) + rect(-30, 44, 60, 20, 7, D),
  tube: (a) => at(0, 0, 8, rect(-8, -78, 16, 148, 6, M) + rect(-12, -86, 24, 30, 6, D) + rect(-12, -56, 24, 10, 3, a) + rect(-11, 60, 22, 28, 6, D)),
  battery: (a) => at(0, 0, -10, rect(-44, -46, 88, 84, 18, D) + rect(-30, -60, 60, 18, 6, M) + rect(-32, -28, 64, 14, 6, a) + [0, 1, 2, 3].map((i) => rect(-28 + i * 15, 10, 10, 8, 2, '#3fc653')).join('')),
  charger: (a) => `<path d="M10 20 C 70 40 20 90 -40 62" fill="none" stroke="${D}" stroke-width="6"/>` + rect(-36, -52, 62, 72, 12, D) + rect(-22, -70, 8, 20, 2, M) + rect(4, -70, 8, 20, 2, M) + rect(-62, 52, 26, 18, 5, a),
  filter: (a) => rect(-38, -48, 76, 100, 14, L) + Array.from({ length: 9 }, (_, i) => rect(-30 + i * 7, -36, 3, 76, 1, M)).join('') + `<ellipse cy="-48" rx="38" ry="11" fill="${a}"/>` + rect(-38, 44, 76, 14, 6, D),
  bin: (a) => rect(-36, -52, 72, 104, 22, '#dce6ec') + rect(-30, -66, 60, 24, 9, M) + rect(-22, -30, 44, 58, 16, a) + rect(-36, 40, 72, 16, 7, D),
  hose: (a) => `<path d="M-60 50 C -70 -60 60 -80 40 0 S 30 70 66 40" fill="none" stroke="${D}" stroke-width="18" stroke-linecap="round"/>` + at(-60, 52, 8, rect(-13, -4, 26, 32, 6, a)) + at(66, 40, -130, rect(-13, -4, 26, 32, 6, M)),
}
const ACCENTS = [['siyah-nikel', 'Siyah/Nikel', '#7c828b'], ['kirmizi', 'Kırmızı', '#a32638'], ['mor', 'Mor', '#7b4fa3'], ['mavi', 'Kobalt', '#2f5fd0'], ['sari', 'Sarı', '#e2b912'], ['bakir', 'Bakır', '#b87333']]
const written = new Set()
function image(shapes, c) {
  const file = `${shapes.join('-')}-${ACCENTS[c][0]}.svg`
  if (!written.has(file)) {
    const n = shapes.length
    const gap = n > 3 ? 62 : 78
    const body = shapes.map((s, i) => at(200 + (i - (n - 1) / 2) * gap, 200, 0, SHAPES[s](ACCENTS[c][2]), n === 1 ? 1.15 : n > 3 ? 0.6 : 0.75)).join('')
    writeFileSync(path(`app/public/images/accessories/${file}`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#fff"/>${body}</svg>\n`)
    written.add(file)
  }
  return `/images/accessories/${file}`
}

// ---------- ürün tipleri: [ad, çizim(ler), tür, fiyat, uyum grupları] ----------
const T = [
  ['Motorlu silindir temizleme başlığı', ['roller'], 'baslik', 5399, [['x9'], ['x7'], ['x5', 'x3'], ['all']]],
  ['Mobilya altı adaptörü', ['adapter'], 'baslik', 2699, [['x9'], ['x7'], ['x5', 'x3'], ['all']]],
  ['İnatçı kir fırçası', ['brush'], 'baslik', 1199, [['all'], ['sph', 'mini']]],
  ['Karbon fiber yumuşak fırça', ['roller'], 'baslik', 3299, [['sph']]],
  ['Pnömatik başlık', ['turbine'], 'baslik', 5399, [['sph'], ['sph', 'x3']]],
  ['Türbin başlık', ['turbine'], 'baslik', 5999, [['sph'], ['x3'], ['x5']]],
  ['Yumuşak toz alma fırçası', ['dust'], 'baslik', 1199, [['all'], ['sph'], ['mini']]],
  ['Döşeme başlığı', ['upholstery'], 'baslik', 599, [['x9', 'x7'], ['sph'], ['x5', 'x3']]],
  ['Işıklı aralık temizleme başlığı', ['lit'], 'baslik', 1999, [['x9'], ['x7'], ['x5'], ['all']]],
  ['Aralık temizleme başlığı', ['crevice'], 'baslik', 199, [['all'], ['sph'], ['mini']]],
  ['Mini motorlu başlık', ['mini'], 'baslik', 2699, [['x9'], ['x7'], ['x5'], ['x3']]],
  ['Dolanma önleyici mini başlık', ['mini'], 'baslik', 3299, [['x9'], ['x7'], ['x79']]],
  ['Tork motorlu başlık', ['roller'], 'baslik', 5999, [['x9'], ['x7'], ['x5']]],
  ['Optik silindir temizleme başlığı', ['laser'], 'baslik', 5999, [['x9'], ['x7'], ['x79']]],
  ['Kombinasyon başlığı', ['crevice'], 'baslik', 699, [['all'], ['sph'], ['x9']]],
  ['Sert zemin başlığı', ['upholstery'], 'baslik', 1999, [['sph'], ['x3'], ['aqua']]],
  ['Uzatma borusu', ['tube'], 'baslik', 1199, [['sph'], ['x3', 'x5']]],
  ['Kolay montaj adaptörü', ['dock'], 'baslik', 599, [['all'], ['sph']]],
  ['Araç temizlik seti', ['mini', 'crevice', 'brush'], 'set', 2699, [['all'], ['mini']]],
  ['Detaylı temizlik seti', ['crevice', 'lit', 'tube'], 'set', 4199, [['all'], ['x9', 'x7']]],
  ['Ev temizlik seti', ['crevice', 'upholstery', 'brush'], 'set', 1999, [['all'], ['sph']]],
  ['Evcil hayvan bakım seti', ['dust', 'hose', 'dock'], 'set', 4999, [['all'], ['x79']]],
  ['Komple temizlik seti', ['upholstery', 'adapter', 'tube', 'lit'], 'set', 4199, [['all'], ['x9']]],
  ['Çok yönlü temizlik seti', ['mini', 'lit', 'adapter'], 'set', 5999, [['x9'], ['x7', 'x5']]],
  ['Yedek batarya', ['battery'], 'guc', 7999, [['x9'], ['x7'], ['x5']]],
  ['Şarj adaptörü', ['charger'], 'guc', 1199, [['x9', 'x7'], ['x5', 'x3'], ['mini']]],
  ['Duvar şarj ünitesi', ['dock'], 'guc', 1799, [['x9'], ['x7'], ['x5', 'x3']]],
  ['Yıkanabilir filtre', ['filter'], 'parca', 899, [['x9'], ['x7'], ['x5'], ['sph']]],
  ['Toz haznesi', ['bin'], 'parca', 2299, [['x9'], ['x7'], ['sph']]],
  ['Yedek hortum', ['hose'], 'parca', 1499, [['sph']]],
]

const slug = (s) => s.toLocaleLowerCase('tr-TR').replace(/[ığüşöç]/g, (c) => ({ ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' })[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const products = read('products').filter((p) => !p.id.startsWith('vx-a'))
const base = products.filter((p) => p.subcategorySlug === 'supurge-aksesuarlari')
const compat = (groups) => DEVICES.filter((d) => groups.some((g) => G[g].includes(d.id)))
const deviceFields = (list, p) => ({
  specs: [{ label: 'Uyumlu cihazlar', value: list.map((d) => d.label).join(', ') }, ...p.specs.filter((s) => !['Uyumluluk', 'Uyumlu cihazlar'].includes(s.label))],
  tags: [...p.tags.filter((t) => !t.startsWith('cihaz:') && !t.startsWith('tur:')), ...list.map((d) => `cihaz:${d.id}`)],
})
const imageObj = (src, alt) => ({ src, alt, credit: 'Özgün SVG çizim (DYSNKLON projesi)' })

// Ana katalogdaki aksesuarlar aynı biçime getirilir
const BASE_ART = [[['lit'], 'baslik', ['x9', 'x7']], [['dock'], 'guc', ['x9', 'x7']], [['battery'], 'guc', ['x9']], [['crevice', 'lit', 'brush'], 'set', ['all']]]
base.forEach((p, i) => {
  const [shapes, tur, groups] = BASE_ART[i % BASE_ART.length]
  const f = deviceFields(compat(groups), p)
  const name = { 'Cyclon Işıklı Başlık': 'Işıklı temizleme başlığı', 'Cyclon Ayaklı Ünite': 'Ayaklı şarj ünitesi', 'Cyclon Yedek Batarya': 'Tak-çıkar yedek batarya', 'Cyclon Detaylı Temizlik Seti': 'Kapsamlı temizlik seti' }[p.model] ?? p.name
  Object.assign(p, f, { name, isNew: false, tags: [...f.tags, `tur:${tur}`], images: [imageObj(image(shapes, 0), name)], createdAt: `2026-07-0${i + 1}T09:00:00.000Z` })
})

// Her tipten sırayla bir varyant alarak 101 ürüne tamamlanır
const variants = []
for (let round = 0; variants.length < 101 - base.length; round++) {
  T.forEach((t, ti) => {
    if (variants.length >= 101 - base.length) return
    if (round < t[4].length) variants.push({ t, ti, round, groups: t[4][round] })
    else if (round >= 4) variants.push({ t, ti, round, groups: t[4][round % t[4].length] })
  })
}
const extra = variants.map(({ t: [name, shapes, tur, price], ti, round, groups }, i) => {
  const list = compat(groups)
  const c = (ti + round) % ACCENTS.length
  const color = ACCENTS[c][1]
  const stock = i % 9 === 4 || (i > 70 && i % 3 === 0) ? 0 : 8 + ((i * 17) % 110)
  const id = `vx-a${String(i + 1).padStart(3, '0')}`
  const p = {
    id, code: `${520000 + i * 37}-01`, name, model: name, slug: `${slug(name)}-${id}`,
    shortDescription: `${list.length} Cyclon modeliyle uyumlu.`,
    description: `${name}, uyumlu Cyclon süpürgelere tek tıkla takılır. Takmadan önce cihaz kodunuzu uyumluluk listesinden kontrol edin.`,
    highlights: [`${list.length} modelle uyumlu`], categorySlug: 'aksesuar', subcategorySlug: 'supurge-aksesuarlari', brandSlug: 'cyclon',
    price, salePrice: null, images: [imageObj(image(shapes, c), `${name} (${color})`)],
    specs: [{ label: 'Renk', value: color }, { label: 'Garanti', value: '2 yıl' }], boxContents: [name],
    rating: 0, reviewCount: 0, stock, featured: false, isNew: false,
    badges: i % 23 === 7 ? [{ label: 'Yeni teknoloji', tone: 'exclusive' }] : [],
    color, colorCount: 1, colors: [color], variants: [], tags: [],
    createdAt: new Date(Date.UTC(2026, 7, 20) - i * 3600000).toISOString(),
  }
  const f = deviceFields(list, p)
  return Object.assign(p, f, { tags: [...f.tags, `tur:${tur}`] })
})
write('products', [...products, ...extra])

const categories = read('categories')
categories.find((c) => c.slug === 'supurge-aksesuarlari').filterGroups = [
  { key: 'cihaz', label: 'Kullanım şekli', options: DEVICES.map((d) => ({ value: `cihaz:${d.id}`, label: d.label })) },
]
write('categories', categories)
console.log(`Süpürge aksesuarı: ${base.length + extra.length}, görsel: ${written.size}`)
