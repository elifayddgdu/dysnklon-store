// Islak kuru, kablolu ve el süpürgesi sayfalarının ürün içerikleri (referans ekranlar, 24.12.2026).
// prices.mjs sonunda çalışır; tekrar çalıştırmak güvenlidir.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const read = (n) => JSON.parse(readFileSync(path(`server-api/src/data/${n}.json`), 'utf8'))
const write = (n, d) => writeFileSync(path(`server-api/src/data/${n}.json`), `${JSON.stringify(d, null, 2)}\n`)
const products = read('products')
const byId = Object.fromEntries(products.map((p) => [p.id, p]))
const gift = (name) => ({ src: `/images/catalog/${name}-1.svg`, alt: 'Hediye ürün', credit: 'Özgün SVG çizim (DYSNKLON projesi)' })
const campaign = (from, to, count) =>
  `Kampanya ${from} - ${to} tarihleri arasında geçerlidir ve ${count} adet stok ile sınırlıdır.*`
const coupon = { label: 'Kupon fırsatı', tone: 'coupon' }

function edit(id, { model, kind, ...fields }) {
  const p = byId[id]
  if (model) {
    const old = p.name
    p.model = model
    p.name = `DYSNKLON ${model} ${kind}${fields.noColor ? '' : ` (${p.color})`}`
    delete fields.noColor
    for (const image of p.images) image.alt = image.alt.replace(old, p.name)
    p.description = p.description.replace(old, p.name)
  }
  Object.assign(p, fields)
  if (fields.highlights) p.shortDescription = fields.highlights.join(' ').replaceAll('**', '')
}

// ---------- ıslak kuru ----------
edit('vx-015', {
  badges: [coupon],
  highlights: [
    'Serinin en güçlü ve en akıllı kablosuz süpürgesi.',
    'Sıkıştırmalı hazne tozu 30 güne kadar içinde tutar; boşaltma sıklığı azalır.',
    'Yenilenen ıslak temizleme başlığı sert zeminlerdeki lekeleri alır.',
  ],
  campaignNote: campaign('4 Aralık (09:59)', '31 Aralık (09:59)', 2190),
  gifts: [gift('stand-siyah-nikel'), gift('tool-nikel-sari'), gift('bottle-mor-bakir')],
})
edit('vx-017', {
  badges: [{ label: "Sadece DYSNKLON'da", tone: 'exclusive' }],
  highlights: [
    'Güçlü ve hafif gövde, şimdi ıslak temizlik desteğiyle.',
    'Toz miktarını algılayıp emiş gücünü kendisi ayarlar.',
    'Yakaladığı partikül sayısını LCD ekranda gösterir.',
    'Tek şarjla 60 dakikaya kadar kullanım.',
  ],
  campaignNote: campaign('7 Aralık (09:59)', '31 Aralık (09:59)', 3800),
  gifts: [gift('tool-nikel-sari'), gift('tool-siyah-nikel'), gift('tool-seramik-pembe'), gift('tool-beyaz-gumus')],
})
edit('vx-018', {
  model: 'Cyclon X5 Aqua',
  kind: 'ıslak kuru kablosuz süpürge',
  badges: [coupon],
  highlights: [
    'Dolanmayı önleyen başlık ve sert zeminlerde ıslak temizlik.',
    '**150 AW** emiş gücü',
    'Üç güç moduyla 60 dakikaya kadar çalışma süresi.',
    'Giriş seviyesi modele göre %40 daha büyük hazne.',
  ],
  campaignNote: campaign('18 Aralık (15:59)', '31 Aralık (09:59)', 560),
})

// Referansta her kart ayrı modeldir; renk seçeneği bağlantısı tutulmaz.
for (const id of ['vx-015', 'vx-017', 'vx-018']) Object.assign(byId[id], { variants: [], colorCount: 1, colors: [byId[id].color] })

// ---------- kablolu ----------
const corded = [
  ['vx-031', 'Sphere Turbine', 2, '2026-12-03', ['**165 AW** emiş gücü', '**Tüm evde derin temizlik** için tasarlandı.', '**Kolayca** yön değiştirir.', 'Devrilirse kendiliğinden doğrulur.']],
  ['vx-030', 'Sphere Konik', 4, '2026-12-02', ['**135 AW** emiş gücü', '**Tüm evde derin temizlik** için tasarlandı.', '**Kolayca** yön değiştirir.', 'Yıkanacak filtresi yoktur.', 'Devrilirse kendiliğinden doğrulur.', 'Emiş gücü kullanım sırasında düşmez.', 'Gözle görülmeyen tozu ortaya çıkarır.', 'Sert zeminde **yeşil ışıkla tozu görünür kılar.**']],
  ['vx-032', 'Sphere', 3, '2026-12-01', ['**135 AW** emiş gücü', '**Tüm evde derin temizlik** için tasarlandı.', '**Kolayca** yön değiştirir.', 'Yıkanacak filtresi yoktur.', 'Devrilirse kendiliğinden doğrulur.', 'Emiş gücü kullanım sırasında düşmez.', '**Motorlu başlık** saç ve tüyleri fırçaya dolamadan toplar.']],
]
for (const [id, model, extras, date, highlights] of corded) {
  const p = byId[id]
  edit(id, {
    model: `Cyclon ${model}`,
    kind: 'kablolu süpürge',
    highlights,
    badges: [coupon],
    isNew: true,
    createdAt: `${date}T09:00:00.000Z`,
    colorCount: 1,
    colors: [p.color],
    variants: [],
    contentsNote: `1 ana temizleme başlığı ve ${extras} aksesuar`,
    tags: ['tip:kablolu', 'kullanim:sert-zemin', 'kullanim:evcil', 'kullanim:derin', 'hazne:16', 'agirlik:5', 'teknoloji:toz-algilama', 'koleksiyon:hediye'],
  })
}

// ---------- el süpürgesi ----------
edit('vx-034', {
  model: 'Oto+Tekne',
  kind: 'kablosuz el süpürgesi',
  noColor: true,
  highlights: [
    'Güçlü DYSNKLON motorlu kablosuz el süpürgesi.',
    'Evde ve araçta günlük, hızlı temizlik için kompakt tasarım.',
    'Mikroskobik partiküllerin %99,99’unu yakalayıp hapseder.',
  ],
  contentsNote: '3 aksesuar',
  boxContents: ['El süpürgesi gövdesi', 'Mini motorlu başlık', 'Aralık başlığı', 'Kombinasyon başlığı', 'Şarj adaptörü'],
})

const categories = read('categories')
const option = (value, label) => ({ value, label })
const corded3 = categories.find((c) => c.slug === 'kablolu-supurge')
corded3.filterGroups = [
  { key: 'tip', label: 'Tip', options: [option('tip:kablolu', 'Kablolu süpürge')] },
  { key: 'kullanim', label: 'Kullanım şekli', options: [option('kullanim:sert-zemin', 'Sert zeminler'), option('kullanim:evcil', 'Evcil hayvanlı evler için'), option('kullanim:derin', 'Derinlemesine temizlik')] },
  { key: 'hazne', label: 'Hazne hacmi', options: [option('hazne:16', '1.6L + (büyük çaplı temizlik işlerinde maksimum kapasite)')] },
  { key: 'agirlik', label: 'Ağırlık', options: [option('agirlik:5', '5.1kg+')] },
  { key: 'teknoloji', label: 'Teknoloji', options: [option('teknoloji:toz-algilama', 'Toz algılama')] },
]
write('categories', categories)
write('products', products)
console.log('pages: ıslak kuru, kablolu ve el süpürgesi içerikleri güncellendi')
