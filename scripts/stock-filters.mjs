// Stok durumu ve kategoriye özel filtreler (referans sayfalar, 24.12.2026).
// match-counts.mjs sonunda çalışır; tekrar çalıştırmak güvenlidir.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const read = (n) => JSON.parse(readFileSync(path(`server-api/src/data/${n}.json`), 'utf8'))
const write = (n, d) => writeFileSync(path(`server-api/src/data/${n}.json`), `${JSON.stringify(d, null, 2)}\n`)
const products = read('products')
const byId = Object.fromEntries(products.map((p) => [p.id, p]))
const inSub = (slug) => products.filter((p) => p.subcategorySlug === slug)

// ---------- stok ----------
// Saç aksesuarlarının 40 tükenen ürünü match-counts.mjs listesinde tanımlıdır.
products.forEach((p, i) => {
  if (p.subcategorySlug !== 'sac-bakim-aksesuarlari' && p.stock === 0) p.stock = 12 + ((i * 7) % 60)
})
function rename(id, model) {
  const p = byId[id]
  const old = p.name
  p.model = model
  p.name = model
  for (const image of p.images) image.alt = image.alt.replace(old, model)
  p.description = p.description.replace(old, model)
}
for (const id of ['vx-a018', 'vx-a047']) rename(id, 'Yukarı erişim adaptörü')
for (const id of ['vx-a010', 'vx-a039', 'vx-a091']) rename(id, 'Esnek aralık temizleme başlığı')
rename('vx-a046', 'Dar alan uzatma aparatı')

const OUT = [
  // süpürge aksesuarları: 101 üründe 30
  'a008', 'a037', 'a063', 'a018', 'a047', 'a032', 'a060', 'a010', 'a039', 'a091', 'a023', 'a050', 'a059', 'a077', 'a082', 'a001',
  'a068', 'a017', 'a046', 'a014', 'a095', 'a011', 'a040', 'a088', 'a079', 'a086', 'a041', 'a073', 'a076', 'a085',
  // saç: 1 kurutma makinesi, 1 saç derisi köpüğü
  '043', '059',
  // ağız: zencefil ve nane macun + ağız bakım suyu
  'm025', 'm027',
  // filtreler: 6 kumanda, 1 HEPA, 1 karbon
  'm118', 'm119', 'm120', 'm121', 'm122', 'm123', '098', '099',
]
for (const id of OUT) byId[`vx-${id}`].stock = 0

// ---------- etiketler ----------
const PREFIXES = ['tip', 'sac-tipi', 'kullanim', 'sure', 'hazne', 'agirlik', 'teknoloji', 'uyum']
const clear = (p, keys = PREFIXES) => (p.tags = p.tags.filter((t) => !keys.includes(t.split(':')[0])))
const tag = (p, key, ...values) => (p.tags = [...new Set([...p.tags, ...values.map((v) => `${key}:${v}`)])])
const has = (p, t) => p.tags.includes(t)
const COLOR_TAGS = { 'Siyah/Nikel': 'siyah-nikel', 'Seramik pembe': 'seramik-pembe', 'Seramik pembe/Gül altını': 'seramik-pembe', 'Mürdüm/Bakır': 'mor-bakir', 'Lacivert/Kobalt': 'lacivert-kobalt', 'Taş/Adaçayı': 'tas-yesil', 'Taş/Adaçayı yeşili': 'tas-yesil', 'Kırmızı kadife': 'kirmizi-kadife', 'Beyaz/Gümüş': 'beyaz-gumus', 'Beyaz/Altın': 'beyaz-altin', 'Sarı/Nikel': 'nikel-sari', 'Prusya mavisi/Bakır': 'prusya-bakir' }
const paintColor = (p) => {
  clear(p, ['renk'])
  if (COLOR_TAGS[p.color]) tag(p, 'renk', COLOR_TAGS[p.color])
}

// süpürgeler: mevcut kullanım/süre etiketleri korunur, hazne/ağırlık/teknoloji eklenir
const BIN = { 'kablosuz-supurge': '05', 'islak-kuru-supurge': '12', 'robot-supurge': '16', 'islak-zemin-temizleyici': '12', 'kablolu-supurge': '16', 'el-supurgesi': '03' }
const WEIGHT = { 'kablosuz-supurge': '3', 'islak-kuru-supurge': '4', 'robot-supurge': '4', 'islak-zemin-temizleyici': '4', 'kablolu-supurge': '5', 'el-supurgesi': '2' }
const number = (p, label) => Number.parseFloat((p.specs.find((s) => s.label === label)?.value ?? '').replace(',', '.'))
for (const p of products.filter((x) => x.categorySlug === 'supurge')) {
  const sub = p.subcategorySlug
  clear(p, ['hazne', 'agirlik'])
  const liters = number(p, 'Hazne hacmi') || number(p, 'Toz haznesi')
  tag(p, 'hazne', liters ? (liters < 0.4 ? '03' : liters <= 0.6 ? '05' : liters <= 1.2 ? '12' : '16') : BIN[sub])
  const kg = number(p, 'Ağırlık')
  tag(p, 'agirlik', kg ? (kg <= 2 ? '2' : kg <= 3 ? '3' : kg <= 4 ? '4' : '5') : WEIGHT[sub])
  if (sub === 'robot-supurge') {
    tag(p, 'sure', 'uzun')
    tag(p, 'teknoloji', 'uygulama', 'temizlik-turu', 'toz-algilama', 'zemin-algilama')
    tag(p, 'kullanim', 'sert-zemin')
  }
  if (sub !== 'robot-supurge' && sub !== 'kablolu-supurge') tag(p, 'teknoloji', 'kablosuz')
  if (has(p, 'teknoloji:lcd')) tag(p, 'teknoloji', 'geri-sayim')
  if (has(p, 'teknoloji:isik')) tag(p, 'teknoloji', 'akilli-baslik', 'zemin-algilama')
  if (has(p, 'kullanim:hizli')) tag(p, 'kullanim', 'kolaylik')
}
// referanstaki ıslak zemin listesi 7 ürün: ıslak temizleyen robot da listede yer alır
const W = byId['vx-011']
W.tags = W.tags.filter((t) => !['liste:islak-zemin-temizleyici', 'kullanim:islak'].includes(t))
tag(byId['vx-020'], 'liste', 'islak-zemin-temizleyici')
byId['vx-020'].tags = byId['vx-020'].tags.filter((t) => t !== 'agirlik:4')
tag(byId['vx-020'], 'agirlik', '5')
// saç şekillendirme fırçası referansta ayrı kategoridir (şekillendirici sayfası 7 ürün)
byId['vx-m001'].subcategorySlug = 'sac-sekillendirme-fircasi'
for (const p of products) p.tags.sort()

// saç cihazları
const hair = (p, type, types, uses, tech) => {
  clear(p)
  tag(p, 'tip', type)
  tag(p, 'sac-tipi', ...types)
  tag(p, 'kullanim', ...uses)
  tag(p, 'agirlik', '2')
  tag(p, 'teknoloji', ...tech)
  paintColor(p)
}
const ALL_HAIR = ['kivircik', 'bukleli', 'duz', 'dalgali']
for (const p of inSub('sac-kurutma')) {
  const travel = p.model.includes('Travel')
  const neural = p.model.includes('Neural')
  hair(p, 'kurutma', travel ? ['duz', 'dalgali'] : neural ? ALL_HAIR : ['duz', 'dalgali'],
    travel ? ['seyahat', 'kolaylik', 'dogal-fon'] : neural ? ['kivircik-stil', 'cok-yonlu', 'hacim', 'dogal-fon'] : ['dogal-fon', 'hacim', 'kolaylik'],
    travel ? ['asiri-isi', 'iyonizer', 'air'] : neural ? ['air', 'akilli-baslik', 'asiri-isi', 'flyaway', 'iyonizer', 'kisisel', 'duraklat', 'sac-derisi'] : ['air', 'akilli-baslik', 'asiri-isi', 'flyaway', 'iyonizer'])
}
for (const p of [...inSub('sac-sekillendirme'), byId['vx-m001']]) {
  if (p.id === 'vx-m001') {
    hair(p, 'firca', ['duz', 'dalgali'], ['dogal-fon', 'kolaylik', 'hacim'], ['asiri-isi', 'iyonizer'])
    continue
  }
  const id = p.model.includes('i.d')
  hair(p, 'set', ALL_HAIR, ['kivircik-stil', 'cok-yonlu', 'hacim', 'dogal-fon', ...(id ? ['kolaylik'] : ['co'])],
    ['akilli-baslik', 'asiri-isi', 'flyaway', 'iyonizer', ...(id ? ['id', 'kisisel', 'uygulama'] : [])])
}
for (const p of inSub('sac-duzlestirici')) {
  const air = p.model.includes('Air')
  hair(p, 'duzlestirici', air ? ALL_HAIR : ['duz', 'dalgali', 'bukleli'],
    air ? ['dogal-fon', 'islak-kuru', 'kolaylik', 'duz-keskin'] : ['duz-keskin', 'kivircik-stil', 'cok-yonlu', 'seyahat'],
    air ? ['asiri-isi', 'duraklat'] : ['kablosuz', 'duraklat'])
}
inSub('sac-bakim-urunleri').forEach((p) => {
  clear(p)
  clear(p, ['renk'])
  const n = p.name.toLocaleLowerCase('tr-TR')
  const types = ALL_HAIR.filter((t) => n.includes({ kivircik: 'bukleli', bukleli: 'bukleli', duz: 'düz', dalgali: 'düz' }[t]))
  tag(p, 'sac-tipi', ...(types.length ? types : ALL_HAIR))
  tag(p, 'kullanim', n.includes('sonrası') ? 'sonrasi' : n.includes('ön bakım') || n.includes('ısıdan') || n.includes('şekillendirme sprey') ? 'oncesi' : 'sonrasi')
})

// saç aksesuarları: uyumlu cihaz
const HEADS = [
  [/difüzör|kurutma başlığı|odaklı|cihaz standı/i, ['sonic', 'neural', 'sonic-pro']],
  [/bukle|fırça|fön|uzun|hediye/i, ['wrap', 'wrap-id', 'wrap-co']],
  [/tarak|klips|mat/i, ['sonic', 'sleek-air', 'sleek-plate', 'wrap']],
  [/kutu|kılıf|çanta|filtre/i, ['sonic', 'sleek-air', 'wrap-id', 'wrap-co']],
]
for (const p of inSub('sac-bakim-aksesuarlari')) {
  clear(p)
  tag(p, 'uyum', ...(HEADS.find(([re]) => re.test(p.name))?.[1] ?? ['wrap']))
  paintColor(p)
}
const DEVICE = [['Compact', 'compact'], ['Tower', 'tower'], ['Big Quiet', 'big'], ['Hot+Cool', 'hotcool'], ['Humid+', 'humid'], ['Breeze', 'breeze']]
for (const p of inSub('filtreler')) {
  clear(p)
  clear(p, ['renk'])
  const found = DEVICE.filter(([name]) => p.name.includes(name)).map(([, id]) => id)
  tag(p, 'uyum', ...(found.length ? found : ['tower', 'hotcool', 'humid']))
}

// hava temizleyiciler
for (const p of ['hava-temizleyici', 'isitici-hava-temizleyici', 'nemlendirici', 'tasinabilir-fan'].flatMap(inSub)) {
  clear(p)
  const sub = p.subcategorySlug
  const n = p.model
  if (sub === 'tasinabilir-fan') {
    tag(p, 'tip', 'temizleyici')
    tag(p, 'kullanim', 'serinletme')
    tag(p, 'agirlik', '2')
    tag(p, 'teknoloji', 'esinti', 'tasinabilir', ...(n.includes('Mini') ? ['kablosuz'] : ['gece']))
  } else {
    const compact = n.includes('Compact')
    tag(p, 'tip', sub === 'nemlendirici' ? 'nemlendirme' : 'temizleyici')
    tag(p, 'kullanim', 'filtre', 'alerjen', 'acik-mutfak', 'evcil', 'cok-yonlu',
      ...(sub === 'isitici-hava-temizleyici' ? ['isitma', 'serinletme'] : []), ...(sub === 'nemlendirici' ? ['nem', 'serinletme'] : []))
    tag(p, 'agirlik', compact ? '4' : n.includes('Big') ? '6' : '5')
    tag(p, 'teknoloji', 'hepa', 'auto', 'gece', 'filtre-omru',
      ...(compact ? ['hush'] : ['lcd', 'uygulama', 'no2', 'co2']), ...(n.includes('Humid') || n.includes('Big') ? ['formaldehit'] : []))
  }
  paintColor(p)
}

// ağız bakımı
for (const p of ['agiz-dusu', 'yedek-baslik', 'dis-macunu-agiz-suyu'].flatMap(inSub)) {
  clear(p)
  const sub = p.subcategorySlug
  if (sub === 'agiz-dusu') {
    tag(p, 'kullanim', 'derin', 'dis-eti', 'su-jeti', 'nefes')
    tag(p, 'agirlik', '2')
    tag(p, 'teknoloji', 'basinc', 'su-jeti', 'kamera', 'uygulama')
    paintColor(p)
  } else if (sub === 'yedek-baslik') {
    tag(p, 'kullanim', 'derin', 'dis-eti')
    paintColor(p)
  } else {
    clear(p, ['renk'])
    tag(p, 'tip', 'formulasyon')
    tag(p, 'kullanim', 'nefes', p.name.includes('hassas') ? 'hassas' : 'beyazlatma', 'dis-eti')
  }
}
write('products', products)

// ---------- filtre grupları ----------
const group = (key, label, list) => ({ key, label, options: list.map(([v, l]) => ({ value: `${key}:${v}`, label: l })) })
const vacuum = [
  group('kullanim', 'Kullanım şekli', [['filtre', 'Gelişmiş filtreleme'], ['alerjen', 'Alerjenleri yakalama'], ['kolaylik', 'Kullanım kolaylığı'], ['sert-zemin', 'Sert zeminler'], ['acik-mutfak', 'Açık mutfak'], ['evcil', 'Evcil hayvanlı evler için'], ['derin', 'Derinlemesine temizlik'], ['islak', 'Islak temizlik'], ['hizli', 'Hızlı ve pratik temizlik']]),
  group('sure', 'Çalışma süresi', [['30', '30 dakika'], ['50', '50 dakika'], ['60', '60 dakika'], ['70', '70 dakika'], ['uzun', '70 dakikadan fazla']]),
  group('hazne', 'Hazne hacmi', [['03', "0.3 L'ye kadar (küçük temizlik işleri)"], ['05', '0.3-0.5 L (günlük temizlik)'], ['12', '0.5-1.2 L (daha uzun süreli temizlik)'], ['16', '1.6 L + (maksimum kapasite)']]),
  group('agirlik', 'Ağırlık', [['2', "2 kg'a kadar"], ['3', '2.1 kg - 3 kg'], ['4', '3.1 kg - 4 kg'], ['5', '5.1 kg+']]),
  group('teknoloji', 'Teknoloji', [['akilli-baslik', 'Akıllı başlıklar'], ['geri-sayim', 'Çalışma süresi geri sayımı'], ['hepa', 'HEPA filtrasyonu'], ['isik', 'Işıklı temizleme başlığı'], ['kablosuz', 'Kablosuz'], ['lcd', 'LCD ekran'], ['batarya', 'Tak-çıkar batarya'], ['temizlik-turu', 'Temizlik türü algılama'], ['toz-algilama', 'Toz algılama'], ['uygulama', 'Uygulama bağlantısı'], ['zemin-algilama', 'Zemin tipi algılama']]),
]
const vacuumTip = group('tip', 'Tip', [['kablosuz', 'Kablosuz süpürge'], ['el', 'El süpürgesi'], ['islak-kuru', 'Islak kuru kablosuz süpürge']])
const hairTypes = group('sac-tipi', 'Saç tipiniz', [['kivircik', 'Kıvırcık'], ['bukleli', 'Bukleli'], ['duz', 'Düz'], ['dalgali', 'Dalgalı']])
const hairUse = group('kullanim', 'Kullanım şekli', [['kivircik-stil', 'Kıvırcık ve dalgalı stiller'], ['kolaylik', 'Kullanım kolaylığı'], ['cok-yonlu', 'Farklı saç stilleri / Çok yönlü şekillendirme'], ['dogal-fon', 'Doğal düz fön'], ['duz-keskin', 'Düz ve keskin saç stilleri'], ['hacim', 'Hacimli fön'], ['islak-kuru', 'Islaktan kuruya şekillendirme'], ['co', 'Aeris Wrap Co'], ['seyahat', 'Seyahat']])
const hairTech = group('teknoloji', 'Teknoloji', [['air', 'Hava çoğaltma teknolojisi'], ['akilli-baslik', 'Akıllı başlıklar'], ['asiri-isi', 'Aşırı ısı olmadan'], ['flyaway', 'Elektriklenmeyi önleme'], ['id', 'Kişiye özel bukle programı'], ['iyonizer', 'İyonizer'], ['kablosuz', 'Kablosuz'], ['kisisel', 'Kişiye özel ayarlar'], ['duraklat', 'Otomatik duraklatma'], ['sac-derisi', 'Saç derisi algılama'], ['uygulama', 'Uygulama bağlantısı']])
const light = group('agirlik', 'Ağırlık', [['2', "2 kg'a kadar"]])
const hairDevice = [hairTypes, hairUse, light, hairTech]
const compat = (list) => [group('uyum', 'Kullanım şekli', list)]
const air = [
  group('tip', 'Tip', [['temizleyici', 'Hava temizleyiciler'], ['nemlendirme', 'Nemlendirme özellikli hava temizleyiciler']]),
  group('kullanim', 'Kullanım şekli', [['filtre', 'Gelişmiş filtreleme'], ['alerjen', 'Alerjenleri yakalama'], ['cok-yonlu', 'Çok fonksiyonlu'], ['acik-mutfak', 'Açık mutfak'], ['evcil', 'Evcil hayvanlı evler için'], ['serinletme', 'Serinletme'], ['isitma', 'Isıtma ve hava temizleme'], ['nem', 'Nemlendirme ve hava temizleme']]),
  group('agirlik', 'Ağırlık', [['2', "2 kg'a kadar"], ['4', '3.1 - 4 kg'], ['5', '4.1 - 5 kg'], ['6', '5.1 kg+']]),
  group('teknoloji', 'Teknoloji', [['esinti', 'Esinti modu'], ['hepa', 'HEPA filtrasyonu'], ['kablosuz', 'Kablosuz'], ['lcd', 'LCD ekran'], ['uygulama', 'Uygulama bağlantısı'], ['filtre-omru', 'Uzun filtre ömrü'], ['auto', 'Auto mod'], ['gece', 'Gece modu'], ['no2', 'Gelişmiş NO2 yakalama'], ['formaldehit', 'Formaldehit sensörü'], ['co2', 'CO₂ sensörü'], ['hush', 'Sessiz jet hava akışı'], ['tasinabilir', 'Taşınabilir']]),
]
const oral = [
  group('tip', 'Tip', [['formulasyon', 'Formülasyon']]),
  group('kullanim', 'Kullanım şekli', [['beyazlatma', 'Beyazlatma'], ['hassas', 'Hassas'], ['derin', 'Derin temizlik'], ['dis-eti', 'Diş eti sağlığı'], ['su-jeti', 'Su jetiyle temizleme / arayüz temizliği'], ['nefes', 'Nefesi ferahlatır']]),
  group('agirlik', 'Ağırlık', [['2', "2 kg'a kadar"]]),
  group('teknoloji', 'Teknoloji', [['basinc', 'Basınç algılama'], ['su-jeti', 'Entegre su jetiyle temizleme özelliği'], ['kamera', 'Ağız içi kamera'], ['uygulama', 'Uygulama bağlantısı']]),
]
const GROUPS = {
  'kablosuz-supurge': [vacuumTip, ...vacuum], 'islak-kuru-supurge': vacuum, 'robot-supurge': vacuum, 'islak-zemin-temizleyici': vacuum, 'kablolu-supurge': vacuum, 'el-supurgesi': vacuum,
  'sac-kurutma': hairDevice, 'sac-sekillendirme': hairDevice, 'sac-duzlestirici': hairDevice,
  'sac-bakim-urunleri': [hairTypes, group('kullanim', 'Kullanım şekli', [['sonrasi', 'Şekillendirme sonrası'], ['oncesi', 'Şekillendirme öncesi']])],
  'sac-bakim-aksesuarlari': compat([['sonic', 'Aeris Sonic ve Sonic Travel'], ['neural', 'Aeris Sonic Neural'], ['sonic-pro', 'Aeris Sonic Pro'], ['sleek-air', 'Sleek Air'], ['sleek-plate', 'Sleek Plate'], ['wrap', 'Aeris Wrap'], ['wrap-id', 'Aeris Wrap i.d'], ['wrap-co', 'Aeris Wrap Co']]),
  filtreler: compat(DEVICE.map(([name, id]) => [id, `Purea ${name}`])),
  'hava-temizleyici': air, 'isitici-hava-temizleyici': air, nemlendirici: air, 'tasinabilir-fan': air,
  'agiz-dusu': oral, 'yedek-baslik': oral, 'dis-macunu-agiz-suyu': oral,
  'masa-lambasi': [], 'ayakli-lamba': [], // referansta aydınlatmada filtre yok
}
// robot ve ıslak zemin sayfalarında referansta yalnızca bu seçenekler var
const only = (groups, allowed) => groups.map((g) => (allowed[g.key] ? { ...g, options: g.options.filter((o) => allowed[g.key].includes(o.value.split(':')[1])) } : g))
GROUPS['robot-supurge'] = only(vacuum, { kullanim: ['alerjen', 'sert-zemin', 'acik-mutfak', 'evcil', 'derin', 'islak'], sure: ['uzun'], hazne: ['16'], agirlik: ['4', '5'], teknoloji: ['temizlik-turu', 'toz-algilama', 'uygulama', 'zemin-algilama'] })
GROUPS['islak-zemin-temizleyici'] = only(vacuum, { sure: ['30', '60', '70', 'uzun'], hazne: ['05', '12', '16'], agirlik: ['3', '4', '5'], teknoloji: ['akilli-baslik', 'geri-sayim', 'isik', 'kablosuz', 'lcd', 'batarya', 'temizlik-turu', 'toz-algilama', 'uygulama', 'zemin-algilama'] })
GROUPS['sac-sekillendirme-fircasi'] = hairDevice

let categories = read('categories').filter((c) => c.slug !== 'sac-sekillendirme-fircasi')
const styler = categories.find((c) => c.slug === 'sac-sekillendirme')
categories.push({ ...styler, id: 'cat-sac-sekillendirme-fircasi', slug: 'sac-sekillendirme-fircasi', name: 'Saç şekillendirme fırçası', title: 'Saç şekillendirme fırçası', description: 'Islak saçtan başlayarak kurutun ve şekillendirin.', order: 28 })
write('categories', categories.map((c) => (GROUPS[c.slug] ? { ...c, filterGroups: GROUPS[c.slug] } : c)))

const out = (f) => products.filter((p) => p.stock === 0 && f(p)).length
console.log(`stock-filters: tükenen süpürge ${out((p) => p.categorySlug === 'supurge')}, süp. aksesuar ${out((p) => p.subcategorySlug === 'supurge-aksesuarlari')}, saç cihazı ${out((p) => ['sac-kurutma', 'sac-sekillendirme', 'sac-duzlestirici'].includes(p.subcategorySlug))}, bakım ${out((p) => p.subcategorySlug === 'sac-bakim-urunleri')}, saç aksesuarı ${out((p) => p.subcategorySlug === 'sac-bakim-aksesuarlari')}, ağız ${out((p) => p.categorySlug === 'agiz-bakimi')}, hava ${out((p) => p.categorySlug === 'hava-kalitesi')}, filtre ${out((p) => p.subcategorySlug === 'filtreler')}`)

await import('./prices.mjs')
