/**
 * Katalog üreticisi: 100 ürün, 27 kategori (6 üst + 21 alt), 9 marka/koleksiyon, kampanyalar,
 * banner'lar, örnek yorumlar ve TÜM ürün/banner görsellerini (özgün SVG) üretir.
 *
 * Çalıştırma:  npx tsx scripts/generate-catalog.ts
 * Çıktı:       server-api/src/data/*.json, app/public/images/{catalog,banners}/*.svg
 *
 * Deterministiktir (sabit tohumlu PRNG); aynı girdiyle aynı çıktıyı üretir.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Banner,
  Brand,
  Bundle,
  Campaign,
  Category,
  FilterGroup,
  ImageAsset,
  Product,
  ProductBadge,
  ProductSpec,
  Review,
} from '../shared/types/index.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = join(root, 'server-api/src/data')
const catalogImgDir = join(root, 'app/public/images/catalog')
const bannerImgDir = join(root, 'app/public/images/banners')

// ---------- deterministik rastgelelik ----------
let seed = 20261220
function rand(): number {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T
const round = (n: number, step = 1): number => Math.round(n / step) * step

// ---------- renkler ----------
interface Colorway {
  id: string
  label: string
  body: string
  accent: string
}
const C: Record<string, Colorway> = {
  sb: { id: 'siyah-bakir', label: 'Mat siyah/Bakır', body: '#2a2a2a', accent: '#b87333' },
  ns: { id: 'nikel-sari', label: 'Sarı/Nikel', body: '#9aa0a6', accent: '#e2b912' },
  gm: { id: 'gumus-mor', label: 'Gümüş/Mor', body: '#c3c7cc', accent: '#7b4fa3' },
  pb: { id: 'prusya-bakir', label: 'Prusya mavisi/Bakır', body: '#1f3a5f', accent: '#c8813f' },
  sp: { id: 'seramik-pembe', label: 'Seramik pembe/Gül altını', body: '#efc4bf', accent: '#b98a6b' },
  bg: { id: 'beyaz-gumus', label: 'Beyaz/Gümüş', body: '#f1f1f1', accent: '#aab0b7' },
  sn: { id: 'siyah-nikel', label: 'Siyah/Nikel', body: '#1e1e1e', accent: '#a7abb0' },
  kk: { id: 'kirmizi-kadife', label: 'Kırmızı kadife', body: '#7e1a2a', accent: '#d4a373' },
  mb: { id: 'mor-bakir', label: 'Mürdüm/Bakır', body: '#4a2a3f', accent: '#c47f4f' },
  ba: { id: 'beyaz-altin', label: 'Beyaz/Altın', body: '#f3f3f0', accent: '#c9a24a' },
  lk: { id: 'lacivert-kobalt', label: 'Lacivert/Kobalt', body: '#1b2a4a', accent: '#2f5fd0' },
  ty: { id: 'tas-yesil', label: 'Taş/Adaçayı yeşili', body: '#d8d3c8', accent: '#7a9a7e' },
}

// ---------- SVG ürün çizimleri ----------
type Shape =
  | 'stick' | 'robot' | 'wetcleaner' | 'canister' | 'handheld' | 'dryer' | 'styler' | 'brush'
  | 'straightener' | 'bottle' | 'oral' | 'oralhead' | 'purifier' | 'heater' | 'humidifier'
  | 'fan' | 'desklamp' | 'floorlamp' | 'tool' | 'filter' | 'battery' | 'case' | 'stand'

function drawShape(shape: Shape, c: Colorway): string {
  const b = c.body
  const a = c.accent
  const dark = '#222'
  switch (shape) {
    case 'stick':
      return `<g transform="rotate(-16 200 200)"><rect x="193" y="118" width="14" height="190" rx="4" fill="${a}"/><rect x="166" y="52" width="68" height="74" rx="16" fill="${b}"/><circle cx="200" cy="72" r="20" fill="${a}" opacity=".9"/><circle cx="200" cy="72" r="11" fill="#5fc2c9"/><rect x="176" y="96" width="48" height="58" rx="10" fill="#d8dde2" stroke="${b}" stroke-width="4"/><rect x="226" y="82" width="22" height="46" rx="6" fill="${dark}"/><rect x="134" y="296" width="132" height="36" rx="10" fill="${dark}"/><rect x="140" y="322" width="120" height="12" rx="6" fill="#3b4cc0"/></g>`
    case 'robot':
      return `<circle cx="200" cy="210" r="130" fill="${b}"/><circle cx="200" cy="210" r="112" fill="none" stroke="${a}" stroke-width="6"/><circle cx="200" cy="170" r="30" fill="${dark}"/><circle cx="200" cy="170" r="12" fill="#5fc2c9"/><rect x="150" y="250" width="100" height="18" rx="9" fill="${a}"/><path d="M90 300 l-20 22" stroke="#c43a3a" stroke-width="6" stroke-linecap="round"/>`
    case 'wetcleaner':
      return `<rect x="186" y="50" width="28" height="200" rx="10" fill="${b}"/><rect x="168" y="40" width="64" height="26" rx="10" fill="${dark}"/><rect x="164" y="170" width="72" height="90" rx="14" fill="#cfe7f2" stroke="${a}" stroke-width="5"/><rect x="120" y="270" width="160" height="56" rx="16" fill="${dark}"/><rect x="128" y="312" width="144" height="18" rx="9" fill="${a}"/>`
    case 'canister':
      return `<circle cx="150" cy="280" r="74" fill="${a}"/><circle cx="150" cy="280" r="46" fill="${b}"/><circle cx="150" cy="280" r="18" fill="#d8dde2"/><path d="M200 240 C 260 210, 250 140, 270 90" stroke="${dark}" stroke-width="12" fill="none" stroke-linecap="round"/><rect x="262" y="60" width="14" height="190" rx="5" fill="#b9bec4" transform="rotate(12 270 150)"/><rect x="250" y="320" width="110" height="26" rx="10" fill="${dark}"/>`
    case 'handheld':
      return `<g transform="rotate(-10 200 200)"><rect x="150" y="150" width="120" height="80" rx="24" fill="${b}"/><circle cx="210" cy="190" r="26" fill="${a}"/><rect x="250" y="210" width="34" height="80" rx="10" fill="${dark}"/><rect x="60" y="176" width="96" height="28" rx="12" fill="#cfd4da"/><rect x="40" y="182" width="30" height="16" rx="6" fill="${dark}"/></g>`
    case 'dryer':
      return `<circle cx="200" cy="140" r="86" fill="${b}"/><circle cx="200" cy="140" r="50" fill="#f7f7f7"/><circle cx="200" cy="140" r="50" fill="none" stroke="${a}" stroke-width="6"/><rect x="176" y="200" width="48" height="160" rx="22" fill="${b}"/><rect x="186" y="230" width="28" height="12" rx="6" fill="${a}"/><rect x="186" y="330" width="28" height="22" rx="8" fill="${a}"/>`
    case 'styler':
      return `<g transform="rotate(-8 200 200)"><rect x="182" y="40" width="36" height="200" rx="18" fill="${a}"/><rect x="186" y="60" width="28" height="160" rx="14" fill="none" stroke="${b}" stroke-width="3" stroke-dasharray="6 8"/><rect x="176" y="236" width="48" height="130" rx="22" fill="${b}"/><circle cx="200" cy="268" r="9" fill="${a}"/></g><rect x="290" y="250" width="26" height="90" rx="12" fill="${a}" opacity=".85"/><rect x="330" y="270" width="22" height="70" rx="10" fill="${b}" opacity=".85"/>`
    case 'brush':
      return `<g transform="rotate(-14 200 200)"><rect x="170" y="40" width="60" height="150" rx="26" fill="${b}"/><g stroke="${a}" stroke-width="4" stroke-linecap="round">${Array.from({ length: 7 }, (_, i) => `<line x1="${178 + i * 7.5}" y1="55" x2="${178 + i * 7.5}" y2="175"/>`).join('')}</g><rect x="180" y="188" width="40" height="170" rx="18" fill="${b}"/><rect x="190" y="220" width="20" height="10" rx="5" fill="${a}"/></g>`
    case 'straightener':
      return `<g transform="rotate(-6 200 200)"><rect x="150" y="40" width="40" height="300" rx="16" fill="${b}"/><rect x="210" y="40" width="40" height="300" rx="16" fill="${b}"/><rect x="158" y="50" width="24" height="110" rx="8" fill="${a}"/><rect x="218" y="50" width="24" height="110" rx="8" fill="${a}"/><rect x="170" y="320" width="60" height="30" rx="10" fill="${dark}"/></g>`
    case 'bottle':
      return `<rect x="150" y="110" width="100" height="230" rx="24" fill="${b}"/><rect x="176" y="70" width="48" height="48" rx="8" fill="${a}"/><rect x="166" y="190" width="68" height="60" fill="#fff" opacity=".85"/><rect x="176" y="206" width="48" height="6" fill="${a}"/><rect x="176" y="222" width="32" height="6" fill="#999"/>`
    case 'oral':
      return `<rect x="182" y="70" width="36" height="250" rx="18" fill="${b}"/><rect x="194" y="30" width="12" height="60" rx="6" fill="${a}"/><circle cx="200" cy="160" r="8" fill="${a}"/><rect x="150" y="300" width="100" height="50" rx="18" fill="#cfe7f2" stroke="${b}" stroke-width="5"/>`
    case 'oralhead':
      return `${[150, 200, 250].map((x) => `<rect x="${x - 10}" y="110" width="20" height="170" rx="10" fill="${b}"/><rect x="${x - 4}" y="80" width="8" height="40" rx="4" fill="${a}"/>`).join('')}`
    case 'purifier':
      return `<rect x="150" y="190" width="100" height="160" rx="18" fill="${b}"/><g stroke="${a}" stroke-width="2" opacity=".6">${Array.from({ length: 10 }, (_, i) => `<line x1="160" y1="${205 + i * 14}" x2="240" y2="${205 + i * 14}"/>`).join('')}</g><path d="M162 190 V90 a38 38 0 0 1 76 0 V190" fill="none" stroke="${b}" stroke-width="20"/><rect x="186" y="300" width="28" height="8" rx="4" fill="${a}"/>`
    case 'heater':
      return `<rect x="150" y="220" width="100" height="130" rx="18" fill="${b}"/><ellipse cx="200" cy="130" rx="60" ry="96" fill="none" stroke="${b}" stroke-width="20"/><ellipse cx="200" cy="130" rx="60" ry="96" fill="none" stroke="${a}" stroke-width="3"/><circle cx="200" cy="300" r="6" fill="#e24a2a"/>`
    case 'humidifier':
      return `<rect x="140" y="250" width="120" height="100" rx="22" fill="#cfe7f2" stroke="${b}" stroke-width="6"/><rect x="160" y="190" width="80" height="64" rx="12" fill="${b}"/><path d="M170 190 V110 a30 30 0 0 1 60 0 V190" fill="none" stroke="${b}" stroke-width="18"/><path d="M200 60 q8 14 0 22 q-8 -8 0 -22" fill="${a}"/>`
    case 'fan':
      return `<rect x="164" y="150" width="72" height="190" rx="30" fill="${b}"/><circle cx="200" cy="190" r="28" fill="${a}"/><g stroke="${b}" stroke-width="5">${Array.from({ length: 6 }, (_, i) => `<line x1="200" y1="190" x2="${200 + 24 * Math.cos((i * Math.PI) / 3)}" y2="${190 + 24 * Math.sin((i * Math.PI) / 3)}"/>`).join('')}</g><rect x="184" y="300" width="32" height="8" rx="4" fill="${a}"/>`
    case 'desklamp':
      return `<rect x="130" y="330" width="140" height="20" rx="8" fill="${b}"/><rect x="194" y="120" width="12" height="214" fill="${a}"/><rect x="120" y="108" width="190" height="20" rx="8" fill="${b}"/><rect x="130" y="126" width="80" height="6" fill="#fff6c8"/><circle cx="200" cy="118" r="10" fill="${a}"/>`
    case 'floorlamp':
      return `<rect x="150" y="350" width="100" height="14" rx="6" fill="${b}"/><rect x="196" y="40" width="8" height="314" fill="${a}"/><rect x="140" y="40" width="140" height="18" rx="8" fill="${b}"/><rect x="150" y="56" width="60" height="5" fill="#fff6c8"/>`
    case 'tool':
      return `<g transform="rotate(-20 200 200)"><rect x="185" y="60" width="30" height="190" rx="12" fill="${b}"/><rect x="130" y="240" width="140" height="60" rx="16" fill="${dark}"/><rect x="138" y="284" width="124" height="14" rx="7" fill="${a}"/></g>`
    case 'filter':
      return `<rect x="140" y="110" width="120" height="200" rx="20" fill="${b}"/><g stroke="${a}" stroke-width="3">${Array.from({ length: 12 }, (_, i) => `<line x1="${150 + i * 9}" y1="125" x2="${150 + i * 9}" y2="295"/>`).join('')}</g><ellipse cx="200" cy="110" rx="60" ry="14" fill="${a}"/>`
    case 'battery':
      return `<rect x="130" y="150" width="140" height="110" rx="18" fill="${b}"/><rect x="150" y="170" width="100" height="16" rx="8" fill="${a}"/><g fill="#7ed957">${[0, 1, 2, 3].map((i) => `<rect x="${158 + i * 22}" y="215" width="16" height="10" rx="3"/>`).join('')}</g>`
    case 'case':
      return `<rect x="100" y="140" width="200" height="170" rx="26" fill="${b}"/><rect x="170" y="110" width="60" height="40" rx="14" fill="none" stroke="${a}" stroke-width="10"/><rect x="100" y="214" width="200" height="8" fill="${a}"/>`
    case 'stand':
      return `<rect x="140" y="340" width="120" height="16" rx="6" fill="${b}"/><rect x="194" y="60" width="12" height="290" fill="${b}"/><rect x="170" y="60" width="60" height="24" rx="8" fill="${a}"/><rect x="176" y="150" width="48" height="14" rx="6" fill="${a}"/>`
  }
}

function productSvg(shape: Shape, c: Colorway, view: 1 | 2 | 3): string {
  const bg = view === 2 ? '#0d0d0d' : view === 3 ? '#e9e9e9' : '#f3f3f3'
  const inner = drawShape(shape, c)
  const content =
    view === 2
      ? `<radialGradient id="g" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#0d0d0d"/></radialGradient><rect width="400" height="400" fill="url(#g)"/><g transform="translate(40 30) scale(.8)">${inner}</g>`
      : view === 3
        ? `<g transform="translate(-200 -150) scale(2)">${inner}</g>`
        : inner
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img"><rect width="400" height="400" fill="${bg}"/>${content}</svg>`
}

// ---------- banner çizimleri (siyah zemin, yakın plan soyut makine detayları) ----------
function bannerSvg(kind: 'trio' | 'cyclone' | 'ring' | 'loop' | 'light' | 'water' | 'gift', palette: [string, string, string]): string {
  const [p1, p2, p3] = palette
  const W = 1600
  const H = 800
  let body = ''
  if (kind === 'trio') {
    body = `<g transform="translate(560 0)">
      <rect width="350" height="800" fill="#101010"/>${Array.from({ length: 9 }, (_, i) => `<ellipse cx="${175}" cy="${400}" rx="${40 + i * 4}" ry="150" fill="none" stroke="${p1}" stroke-width="26" transform="rotate(${i * 40} 175 400)" opacity=".9"/>`).join('')}
      <rect x="350" width="350" height="800" fill="#0b0b0b"/><circle cx="525" cy="360" r="150" fill="none" stroke="${p2}" stroke-width="10"/><circle cx="525" cy="360" r="110" fill="#171717" stroke="#333" stroke-width="4"/>${[0, 1, 2].map((i) => `<circle cx="${470 + i * 30}" cy="${300 + i * 40}" r="14" fill="#2b2b2b" stroke="#888" stroke-width="3"/>`).join('')}<circle cx="560" cy="470" r="28" fill="#cfcfcf"/>
      <rect x="700" width="340" height="800" fill="#141414"/><rect x="760" y="80" width="260" height="720" rx="120" fill="${p3}"/><rect x="800" y="140" width="180" height="200" rx="60" fill="#5a5a5a"/></g>`
  } else if (kind === 'cyclone') {
    body = `<g transform="translate(1050 420)">${Array.from({ length: 12 }, (_, i) => `<circle r="${40 + i * 30}" fill="none" stroke="${i % 3 === 0 ? p1 : i % 3 === 1 ? p2 : '#2c2c2c'}" stroke-width="${i % 2 ? 6 : 14}" opacity="${1 - i * 0.05}"/>`).join('')}<circle r="30" fill="${p3}"/></g>`
  } else if (kind === 'ring') {
    body = `<g transform="translate(1100 470)"><circle r="300" fill="#1a1a1a"/><circle r="300" fill="none" stroke="${p1}" stroke-width="30"/><circle r="200" fill="none" stroke="${p2}" stroke-width="14"/><circle r="120" fill="#0b0b0b"/>${[0, 1, 2].map((i) => `<circle cx="${-60 + i * 60}" cy="-200" r="22" fill="#2b2b2b" stroke="${p3}" stroke-width="5"/>`).join('')}</g>`
  } else if (kind === 'loop') {
    body = `<g transform="translate(1120 400)"><ellipse rx="190" ry="330" fill="none" stroke="${p1}" stroke-width="60"/><ellipse rx="190" ry="330" fill="none" stroke="${p2}" stroke-width="6"/></g><rect x="980" y="620" width="280" height="200" rx="40" fill="${p3}"/>`
  } else if (kind === 'light') {
    body = `<defs><radialGradient id="l" cx="70%" cy="40%" r="50%"><stop offset="0" stop-color="${p1}" stop-opacity=".9"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#l)"/><rect x="1080" y="120" width="12" height="600" fill="${p2}"/><rect x="900" y="110" width="380" height="30" rx="12" fill="${p3}"/>`
  } else if (kind === 'water') {
    body = `${Array.from({ length: 7 }, (_, i) => `<path d="M800 ${520 + i * 30} q 200 -60 400 0 t 400 0" fill="none" stroke="${i % 2 ? p1 : p2}" stroke-width="10" opacity="${0.9 - i * 0.1}"/>`).join('')}<rect x="1020" y="160" width="160" height="320" rx="40" fill="${p3}"/>`
  } else {
    body = `${[0, 1, 2, 3].map((i) => `<rect x="${820 + i * 170}" y="${260 + (i % 2) * 80}" width="140" height="${260 - (i % 2) * 60}" rx="20" fill="${[p1, p2, p3, '#444'][i]}"/>`).join('')}<rect x="800" y="250" width="720" height="10" fill="#c9a24a"/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="#000"/>${body}</svg>`
}

// ---------- katalog tanımı ----------
interface ModelDef {
  model: string
  typeName: string
  price: number
  highlights: string[]
  specs: ProductSpec[]
  colors: Colorway[]
  tags: string[]
  contents?: string
  box?: string[]
}
interface SubDef {
  slug: string
  name: string
  parent: string
  brand: string
  shape: Shape
  description: string
  filterGroups: FilterGroup[]
  models: ModelDef[]
}

const g = (key: string, label: string, options: [string, string][]): FilterGroup => ({
  key,
  label,
  options: options.map(([value, l]) => ({ value: `${key}:${value}`, label: l })),
})
const spec = (pairs: [string, string][]): ProductSpec[] => pairs.map(([label, value]) => ({ label, value }))

const floorGroups = [
  g('kullanim', 'Kullanım şekli', [['evcil', 'Evcil hayvanlı evler için'], ['sert-zemin', 'Sert zeminler'], ['derin', 'Derinlemesine temizlik'], ['islak', 'Islak temizlik'], ['hizli', 'Hızlı ve pratik temizlik']]),
  g('sure', 'Çalışma süresi', [['30', '30 dakika'], ['60', '60 dakika'], ['70', '70 dakika']]),
  g('teknoloji', 'Teknoloji', [['hepa', 'HEPA filtrasyonu'], ['lcd', 'LCD ekran'], ['isik', 'Işıklı temizleme başlığı'], ['toz-algilama', 'Toz algılama'], ['uygulama', 'Uygulama bağlantısı'], ['batarya', 'Tak-çıkar batarya']]),
]
const hairGroups = [
  g('sac-tipi', 'Saç tipi', [['duz', 'Düz ve dalgalı'], ['kivircik', 'Kıvırcık ve bukleli'], ['ince', 'İnce saç']]),
  g('teknoloji', 'Teknoloji', [['akilli-isi', 'Akıllı ısı kontrolü'], ['manyetik', 'Manyetik başlıklar'], ['uygulama', 'Uygulama bağlantısı']]),
]
const airGroups = [
  g('oda', 'Oda büyüklüğü', [['kucuk', '40 m²\'ye kadar'], ['orta', '40–80 m²'], ['buyuk', '80 m² ve üzeri']]),
  g('teknoloji', 'Teknoloji', [['hepa', 'HEPA H13 filtre'], ['formaldehit', 'Formaldehit algılama'], ['uygulama', 'Uygulama bağlantısı'], ['isitma', 'Isıtma'], ['nem', 'Nemlendirme']]),
]
const simpleGroups = [g('ozellik', 'Özellik', [['kablosuz', 'Kablosuz'], ['seyahat', 'Seyahate uygun'], ['uygulama', 'Uygulama bağlantısı']])]

const subs: SubDef[] = [
  {
    slug: 'kablosuz-supurge', name: 'Kablosuz süpürge', parent: 'supurge', brand: 'cyclon', shape: 'stick',
    description: 'Güçlü emiş, uzun çalışma süresi ve akıllı sensörlerle kablosuz özgürlük.',
    filterGroups: floorGroups,
    models: [
      { model: 'Cyclon X9 Absolute', typeName: 'kablosuz süpürge', price: 55999, highlights: ['**315 AW** emiş gücü', '**70 dakikaya kadar** çalışma süresi', 'Gelişmiş **HEPA** filtre sistemi', 'Işıklı temizleme başlığı'], specs: spec([['Emiş gücü', '315 AW'], ['Çalışma süresi', '70 dk'], ['Hazne hacmi', '0,6 L'], ['Ağırlık', '3,1 kg'], ['Şarj süresi', '4,5 saat']]), colors: [C.sb!, C.ns!], tags: ['kullanim:evcil', 'kullanim:derin', 'sure:70', 'teknoloji:hepa', 'teknoloji:lcd', 'teknoloji:isik', 'teknoloji:toz-algilama', 'teknoloji:batarya'], contents: '2 ana temizleme başlığı ve 4 aksesuar' },
      { model: 'Cyclon X9', typeName: 'kablosuz süpürge', price: 47999, highlights: ['**315 AW** emiş gücü', '**70 dakikaya kadar** çalışma süresi', 'Toz ve kirleri sıkıştırabilen hazne'], specs: spec([['Emiş gücü', '315 AW'], ['Çalışma süresi', '70 dk'], ['Hazne hacmi', '0,6 L'], ['Ağırlık', '3,0 kg']]), colors: [C.sb!, C.sn!], tags: ['kullanim:evcil', 'sure:70', 'teknoloji:hepa', 'teknoloji:lcd'], contents: '1 ana temizleme başlığı ve 4 aksesuar' },
      { model: 'Cyclon X7 Detect', typeName: 'kablosuz süpürge', price: 45999, highlights: ['**240 AW** emiş gücü', '**60 dakikaya kadar** çalışma süresi', 'Görünmeyen tozu gösteren ışık'], specs: spec([['Emiş gücü', '240 AW'], ['Çalışma süresi', '60 dk'], ['Hazne hacmi', '0,76 L'], ['Ağırlık', '3,1 kg']]), colors: [C.ns!, C.pb!], tags: ['kullanim:derin', 'sure:60', 'teknoloji:hepa', 'teknoloji:lcd', 'teknoloji:isik', 'teknoloji:toz-algilama', 'teknoloji:batarya'], contents: '2 ana temizleme başlığı ve 5 aksesuar' },
      { model: 'Cyclon X7 Slim', typeName: 'kablosuz süpürge', price: 35999, highlights: ['**150 AW** emiş gücü', '**60 dakikaya kadar** çalışma süresi', 'Sadece **2,2 kg**'], specs: spec([['Emiş gücü', '150 AW'], ['Çalışma süresi', '60 dk'], ['Hazne hacmi', '0,35 L'], ['Ağırlık', '2,2 kg']]), colors: [C.ns!, C.gm!], tags: ['kullanim:hizli', 'sure:60', 'teknoloji:lcd', 'teknoloji:isik'], contents: '2 ana temizleme başlığı ve 3 aksesuar' },
      { model: 'Cyclon X5 Konik', typeName: 'kablosuz süpürge', price: 29999, highlights: ['**150 AW** emiş gücü', '**60 dakikaya kadar** çalışma süresi', 'Tetik yerine tek tuşla çalışma'], specs: spec([['Emiş gücü', '150 AW'], ['Çalışma süresi', '60 dk'], ['Ağırlık', '2,6 kg']]), colors: [C.gm!, C.lk!], tags: ['kullanim:evcil', 'sure:60', 'teknoloji:hepa'], contents: '1 ana temizleme başlığı ve 2 aksesuar' },
      { model: 'Cyclon X5 Origin', typeName: 'kablosuz süpürge', price: 24999, highlights: ['**130 AW** emiş gücü', '**40 dakikaya kadar** çalışma süresi'], specs: spec([['Emiş gücü', '130 AW'], ['Çalışma süresi', '40 dk'], ['Ağırlık', '2,5 kg']]), colors: [C.gm!, C.ns!], tags: ['kullanim:hizli', 'sure:30'], contents: '1 ana temizleme başlığı ve 2 aksesuar' },
      { model: 'Cyclon X3', typeName: 'kablosuz süpürge', price: 19999, highlights: ['**115 AW** emiş gücü', '**40 dakikaya kadar** çalışma süresi', 'Hijyenik boşaltma'], specs: spec([['Emiş gücü', '115 AW'], ['Çalışma süresi', '40 dk'], ['Ağırlık', '2,5 kg']]), colors: [C.ns!, C.lk!], tags: ['kullanim:hizli', 'sure:30'], contents: '1 ana temizleme başlığı ve 2 aksesuar' },
    ],
  },
  {
    slug: 'islak-kuru-supurge', name: 'Islak kuru kablosuz süpürge', parent: 'supurge', brand: 'cyclon', shape: 'stick',
    description: 'Halıları süpürür, sert zeminleri ıslak temizler: tek makinede iki iş.',
    filterGroups: floorGroups,
    models: [
      { model: 'Cyclon X9 Aqua', typeName: 'ıslak kuru kablosuz süpürge', price: 59999, highlights: ['**315 AW** emiş gücü', 'Islak temizleme başlığı', '**70 dakikaya kadar** çalışma'], specs: spec([['Emiş gücü', '315 AW'], ['Çalışma süresi', '70 dk'], ['Temiz su haznesi', '300 ml']]), colors: [C.sb!, C.pb!], tags: ['kullanim:islak', 'kullanim:sert-zemin', 'sure:70', 'teknoloji:hepa', 'teknoloji:lcd', 'teknoloji:isik'], contents: '2 ana temizleme başlığı ve 4 aksesuar' },
      { model: 'Cyclon X7 Aqua', typeName: 'ıslak kuru kablosuz süpürge', price: 47999, highlights: ['**240 AW** emiş gücü', 'Islak temizleme başlığı', 'LCD partikül raporu'], specs: spec([['Emiş gücü', '240 AW'], ['Çalışma süresi', '60 dk']]), colors: [C.ns!, C.lk!], tags: ['kullanim:islak', 'sure:60', 'teknoloji:lcd', 'teknoloji:toz-algilama'], contents: '2 ana temizleme başlığı ve 3 aksesuar' },
      { model: 'Cyclon X5 Aqua', typeName: 'ıslak kuru kablosuz süpürge', price: 32999, highlights: ['**150 AW** emiş gücü', 'Islak temizleme başlığı'], specs: spec([['Emiş gücü', '150 AW'], ['Çalışma süresi', '60 dk']]), colors: [C.gm!], tags: ['kullanim:islak', 'sure:60'], contents: '2 ana temizleme başlığı ve 3 aksesuar' },
    ],
  },
  {
    slug: 'robot-supurge', name: 'Robot süpürge', parent: 'supurge', brand: 'orbit', shape: 'robot',
    description: 'Evinizi haritalandırır, engelleri tanır ve siz yokken temizler.',
    filterGroups: floorGroups,
    models: [
      { model: 'Orbit 360 Ai', typeName: 'ıslak ve kuru robot süpürge', price: 59999, highlights: ['Yapay zekâ ile leke algılama', 'Islak ve kuru temizlik', 'Otomatik boşaltma istasyonu'], specs: spec([['Navigasyon', '360° kamera + LiDAR'], ['Çalışma süresi', '120 dk'], ['İstasyon', 'Otomatik boşaltma ve yıkama']]), colors: [C.sn!, C.bg!], tags: ['kullanim:islak', 'kullanim:evcil', 'teknoloji:uygulama', 'teknoloji:hepa'], contents: 'Şarj ve boşaltma istasyonu dahil' },
      { model: 'Orbit 360 Vis', typeName: 'robot süpürge', price: 44999, highlights: ['360° görüş sistemi', 'Tank paletleri ile halı geçişi'], specs: spec([['Navigasyon', '360° kamera'], ['Çalışma süresi', '75 dk']]), colors: [C.lk!, C.sn!], tags: ['kullanim:derin', 'teknoloji:uygulama'], contents: 'Şarj istasyonu dahil' },
      { model: 'Orbit S', typeName: 'robot süpürge', price: 29999, highlights: ['Kompakt gövde', 'Uygulama ile zamanlama'], specs: spec([['Navigasyon', 'LiDAR'], ['Çalışma süresi', '90 dk']]), colors: [C.bg!, C.sn!], tags: ['kullanim:hizli', 'teknoloji:uygulama'], contents: 'Şarj istasyonu dahil' },
    ],
  },
  {
    slug: 'islak-zemin-temizleyici', name: 'Islak zemin temizleyici', parent: 'supurge', brand: 'aquaflow', shape: 'wetcleaner',
    description: 'Dökülen sıvıları ve kurumuş lekeleri tek geçişte temizler.',
    filterGroups: floorGroups,
    models: [
      { model: 'Aquaflow W2 Pro', typeName: 'ıslak zemin temizleyici', price: 32999, highlights: ['Kendi kendini temizleyen silindir', 'Ayrı temiz/kirli su haznesi'], specs: spec([['Temiz su', '1 L'], ['Kirli su', '0,8 L'], ['Çalışma süresi', '35 dk']]), colors: [C.lk!, C.sn!], tags: ['kullanim:islak', 'kullanim:sert-zemin', 'sure:30'] },
      { model: 'Aquaflow W1', typeName: 'ıslak zemin temizleyici', price: 26999, highlights: ['Hafif ve çevik', 'Dar alanlara uygun ince profil'], specs: spec([['Temiz su', '0,8 L'], ['Çalışma süresi', '30 dk']]), colors: [C.lk!, C.bg!], tags: ['kullanim:islak', 'kullanim:hizli', 'sure:30'] },
    ],
  },
  {
    slug: 'kablolu-supurge', name: 'Kablolu süpürge', parent: 'supurge', brand: 'cyclon', shape: 'canister',
    description: 'Sınırsız çalışma süresi ve büyük hazne ile kesintisiz güç.',
    filterGroups: floorGroups,
    models: [
      { model: 'Cyclon Sphere Konik', typeName: 'kablolu süpürge', price: 24999, highlights: ['Konik fırça ile dolanmayan saçlar', 'Devrilmeyen top gövde'], specs: spec([['Güç', '1200 W'], ['Hazne hacmi', '1,6 L'], ['Kablo uzunluğu', '6,5 m']]), colors: [C.ns!, C.kk!], tags: ['kullanim:evcil', 'kullanim:derin', 'teknoloji:hepa'] },
      { model: 'Cyclon Sphere', typeName: 'kablolu süpürge', price: 21999, highlights: ['Büyük **1,6 L** hazne', 'Hijyenik tek tuşla boşaltma'], specs: spec([['Güç', '1100 W'], ['Hazne hacmi', '1,6 L']]), colors: [C.gm!, C.ns!], tags: ['kullanim:derin', 'teknoloji:hepa'] },
    ],
  },
  {
    slug: 'el-supurgesi', name: 'El süpürgesi', parent: 'supurge', brand: 'cyclon', shape: 'handheld',
    description: 'Araba, merdiven ve koltuklar için hafif ve güçlü el süpürgeleri.',
    filterGroups: floorGroups,
    models: [
      { model: 'Cyclon Mini H2', typeName: 'kablosuz el süpürgesi', price: 12999, highlights: ['**1,1 kg**', '**30 dakikaya kadar** çalışma'], specs: spec([['Ağırlık', '1,1 kg'], ['Çalışma süresi', '30 dk']]), colors: [C.gm!, C.sn!], tags: ['kullanim:hizli', 'sure:30'] },
      { model: 'Cyclon Mini Car', typeName: 'araç için el süpürgesi', price: 9999, highlights: ['Araç şarj adaptörü', 'Dar aralık başlığı'], specs: spec([['Ağırlık', '1,0 kg'], ['Çalışma süresi', '25 dk']]), colors: [C.bg!, C.sn!], tags: ['kullanim:hizli', 'sure:30'] },
    ],
  },
  {
    slug: 'sac-kurutma', name: 'Saç kurutma makineleri', parent: 'sac-bakimi', brand: 'aeris', shape: 'dryer',
    description: 'Hızlı kurutma, kontrollü ısı ve parlak sonuçlar.',
    filterGroups: hairGroups,
    models: [
      { model: 'Aeris Sonic Neural', typeName: 'saç kurutma makinesi', price: 24999, highlights: ['Mesafeye göre ısıyı ayarlayan sensör', '5 manyetik başlık'], specs: spec([['Güç', '1600 W'], ['Isı ayarı', '4 kademe'], ['Hız ayarı', '3 kademe']]), colors: [C.mb!, C.sp!, C.lk!], tags: ['sac-tipi:duz', 'sac-tipi:kivircik', 'teknoloji:akilli-isi', 'teknoloji:manyetik'] },
      { model: 'Aeris Sonic', typeName: 'saç kurutma makinesi', price: 17999, highlights: ['Aşırı ısı olmadan hızlı kurutma', '5 manyetik başlık'], specs: spec([['Güç', '1600 W'], ['Isı ayarı', '4 kademe']]), colors: [C.sp!, C.kk!, C.ns!], tags: ['sac-tipi:duz', 'teknoloji:akilli-isi', 'teknoloji:manyetik'] },
      { model: 'Aeris Sonic Travel', typeName: 'seyahat tipi saç kurutma makinesi', price: 12999, highlights: ['%30 daha küçük, %25 daha hafif', 'Çift voltaj'], specs: spec([['Ağırlık', '420 g'], ['Voltaj', '110–240 V']]), colors: [C.sp!, C.sn!], tags: ['sac-tipi:ince', 'teknoloji:akilli-isi'] },
    ],
  },
  {
    slug: 'sac-sekillendirme', name: 'Saç şekillendirme ve kurutma setleri', parent: 'sac-bakimi', brand: 'aeris', shape: 'styler',
    description: 'Hava akımıyla bukle, dalga ve pürüzsüz stiller.',
    filterGroups: hairGroups,
    models: [
      { model: 'Aeris Wrap i.d', typeName: 'saç şekillendirme ve kurutma seti', price: 26999, highlights: ['Tek tuşla otomatik bukle', 'Uygulama ile kişisel bukle programı'], specs: spec([['Başlık sayısı', '6'], ['Güç', '1300 W']]), colors: [C.mb!, C.sp!, C.pb!, C.kk!], tags: ['sac-tipi:duz', 'sac-tipi:kivircik', 'teknoloji:uygulama', 'teknoloji:akilli-isi'], contents: '6 başlık ve seyahat çantası' },
      { model: 'Aeris Wrap Co', typeName: 'saç şekillendirme ve kurutma seti', price: 36999, highlights: ['2 kat yüksek hava basıncı', 'Tek geçişte düzleştiren plakalar'], specs: spec([['Başlık sayısı', '7'], ['Güç', '1300 W']]), colors: [C.mb!, C.sp!], tags: ['sac-tipi:duz', 'teknoloji:akilli-isi', 'teknoloji:manyetik'], contents: '7 başlık ve saklama kutusu' },
    ],
  },
  {
    slug: 'sac-duzlestirici', name: 'Saç düzleştiriciler', parent: 'sac-bakimi', brand: 'sleek', shape: 'straightener',
    description: 'Islak saçtan kuruya, hava ile düzleştirme.',
    filterGroups: hairGroups,
    models: [
      { model: 'Sleek Air', typeName: 'hava ile saç düzleştirici', price: 24999, highlights: ['Kuruturken düzleştirir', '2 kat daha parlak saçlar'], specs: spec([['Isı ayarı', '3 kademe'], ['Mod', 'Islak / Kuru']]), colors: [C.mb!, C.pb!, C.sp!], tags: ['sac-tipi:duz', 'sac-tipi:kivircik', 'teknoloji:akilli-isi'] },
      { model: 'Sleek Plate', typeName: 'esnek plakalı saç düzleştirici', price: 14999, highlights: ['Esnek plakalar daha az ısıyla şekillendirir', 'Kablosuz kullanım'], specs: spec([['Plaka', 'Esnek manganez bakır'], ['Çalışma süresi', '30 dk (kablosuz)']]), colors: [C.ns!, C.sp!], tags: ['sac-tipi:ince', 'teknoloji:akilli-isi'] },
    ],
  },
  {
    slug: 'sac-bakim-urunleri', name: 'Saç bakım ve şekillendirme ürünleri', parent: 'sac-bakimi', brand: 'aeris', shape: 'bottle',
    description: 'Makinelerinizle uyumlu bakım ve şekillendirme formülleri.',
    filterGroups: hairGroups,
    models: [
      { model: 'Aeris Omega Serum', typeName: 'durulanmayan saç bakım serumu', price: 1299, highlights: ['Elektriklenmeyi azaltır', 'Tüm saç tipleri için'], specs: spec([['Hacim', '100 ml']]), colors: [C.ba!], tags: ['sac-tipi:duz', 'sac-tipi:kivircik'] },
      { model: 'Aeris Chitosan Sprey', typeName: 'şekillendirme spreyi', price: 999, highlights: ['Esnek tutuş', 'Hafif formül'], specs: spec([['Hacim', '150 ml']]), colors: [C.sp!], tags: ['sac-tipi:ince'] },
      { model: 'Aeris Amino Köpük', typeName: 'saç derisi bakım köpüğü', price: 1199, highlights: ['Saç derisini besler'], specs: spec([['Hacim', '120 ml']]), colors: [C.ty!], tags: ['sac-tipi:duz'] },
      { model: 'Aeris Seyahat Seti', typeName: 'mini bakım seti', price: 2599, highlights: ['Seyahat boy ikili set'], specs: spec([['İçerik', '2 × 50 ml']]), colors: [C.mb!], tags: ['sac-tipi:kivircik'] },
    ],
  },
  {
    slug: 'agiz-dusu', name: 'Ağız duşları', parent: 'agiz-bakimi', brand: 'dentra', shape: 'oral',
    description: 'Diş aralarını su jetiyle nazikçe temizler.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Dentra Jet Pro', typeName: 'kablosuz ağız duşu', price: 9999, highlights: ['Kendi kendini konumlandıran başlık', 'Hızlı şarj'], specs: spec([['Hazne', '160 ml'], ['Çalışma süresi', '28 gün']]), colors: [C.bg!, C.lk!], tags: ['ozellik:kablosuz', 'ozellik:seyahat'] },
      { model: 'Dentra Jet', typeName: 'kablosuz ağız duşu', price: 7999, highlights: ['3 basınç modu', 'IPX7 su geçirmez'], specs: spec([['Hazne', '140 ml']]), colors: [C.bg!, C.sp!], tags: ['ozellik:kablosuz'] },
    ],
  },
  {
    slug: 'yedek-baslik', name: 'Yedek başlıklar', parent: 'agiz-bakimi', brand: 'dentra', shape: 'oralhead',
    description: 'Ağız duşunuz için orijinal yedek başlıklar.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Dentra Başlık Seti', typeName: 'yedek başlık seti (3 adet)', price: 799, highlights: ['3 adet standart başlık'], specs: spec([['Adet', '3']]), colors: [C.bg!], tags: [] },
      { model: 'Dentra Ortodontik Başlık', typeName: 'ortodontik yedek başlık (2 adet)', price: 699, highlights: ['Braket kullanıcıları için'], specs: spec([['Adet', '2']]), colors: [C.lk!], tags: [] },
    ],
  },
  {
    slug: 'hava-temizleyici', name: 'Hava temizleyici fanlar', parent: 'hava-kalitesi', brand: 'purea', shape: 'purifier',
    description: 'Ultra ince partikülleri yakalar, havayı tüm odaya yayar.',
    filterGroups: airGroups,
    models: [
      { model: 'Purea Big Quiet', typeName: 'hava temizleyici', price: 42999, highlights: ['100 m²\'ye kadar odalar', 'Sessiz yüksek hava akışı'], specs: spec([['Oda', '100 m²'], ['Filtre', 'HEPA H13 + karbon'], ['Ses', '47 dB']]), colors: [C.lk!, C.bg!], tags: ['oda:buyuk', 'teknoloji:hepa', 'teknoloji:formaldehit', 'teknoloji:uygulama'] },
      { model: 'Purea Tower', typeName: 'hava temizleyici fan', price: 32999, highlights: ['Partiküllerin %99,95\'ini yakalar', '350° salınım'], specs: spec([['Oda', '81 m²'], ['Filtre', 'HEPA H13']]), colors: [C.sn!, C.bg!], tags: ['oda:buyuk', 'teknoloji:hepa', 'teknoloji:uygulama'] },
      { model: 'Purea Compact', typeName: 'kompakt hava temizleyici', price: 20999, highlights: ['Küçük odalar için', 'Uzaktan kumanda'], specs: spec([['Oda', '40 m²'], ['Filtre', 'HEPA H13']]), colors: [C.bg!, C.sn!, C.ty!], tags: ['oda:kucuk', 'teknoloji:hepa'] },
    ],
  },
  {
    slug: 'isitici-hava-temizleyici', name: 'Isıtıcı özellikli hava temizleyiciler', parent: 'hava-kalitesi', brand: 'purea', shape: 'heater',
    description: 'Kışın ısıtır, yazın serinletir, yıl boyu temizler.',
    filterGroups: airGroups,
    models: [
      { model: 'Purea Hot+Cool', typeName: 'ısıtıcı ve hava temizleyici', price: 34999, highlights: ['Hızlı ve eşit ısıtma', 'Otomatik kapanma'], specs: spec([['Isıtma gücü', '2000 W'], ['Oda', '60 m²']]), colors: [C.bg!, C.sn!, C.lk!], tags: ['oda:orta', 'teknoloji:isitma', 'teknoloji:hepa'] },
    ],
  },
  {
    slug: 'nemlendirici', name: 'Nemlendirici hava temizleyiciler', parent: 'hava-kalitesi', brand: 'purea', shape: 'humidifier',
    description: 'Hijyenik nemlendirme ve hava temizleme bir arada.',
    filterGroups: airGroups,
    models: [
      { model: 'Purea Humid+', typeName: 'nemlendirici hava temizleyici', price: 42999, highlights: ['UV-C ile hijyenik nemlendirme', '36 saate kadar nem'], specs: spec([['Su haznesi', '6 L'], ['Oda', '60 m²']]), colors: [C.ba!, C.sn!, C.bg!], tags: ['oda:orta', 'teknoloji:nem', 'teknoloji:hepa', 'teknoloji:formaldehit'] },
    ],
  },
  {
    slug: 'tasinabilir-fan', name: 'Taşınabilir fanlar', parent: 'hava-kalitesi', brand: 'purea', shape: 'fan',
    description: 'Masaüstü ve kişisel kullanım için sessiz serinlik.',
    filterGroups: airGroups,
    models: [
      { model: 'Purea Breeze', typeName: 'masaüstü fan', price: 8999, highlights: ['10 hız kademesi', 'Sessiz çalışma'], specs: spec([['Hız', '10 kademe']]), colors: [C.ty!, C.lk!], tags: ['oda:kucuk'] },
      { model: 'Purea Mini Cool', typeName: 'taşınabilir fan', price: 5999, highlights: ['Kablosuz kullanım', 'Boyun askısı'], specs: spec([['Çalışma süresi', '8 saat']]), colors: [C.ty!, C.lk!], tags: ['oda:kucuk'] },
    ],
  },
  {
    slug: 'masa-lambasi', name: 'Masa lambaları', parent: 'aydinlatma', brand: 'lumen', shape: 'desklamp',
    description: 'Gün ışığını takip eden akıllı aydınlatma.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Lumen Desk', typeName: 'akıllı masa lambası', price: 18999, highlights: ['Gün ışığı takibi', '60 yıla kadar LED ömrü'], specs: spec([['Işık akısı', '1000 lm'], ['Renk sıcaklığı', '2700–6500 K']]), colors: [C.sn!, C.bg!], tags: ['ozellik:uygulama'] },
      { model: 'Lumen Desk Mini', typeName: 'kompakt masa lambası', price: 12999, highlights: ['Dar alanlar için', 'Dokunmatik kontrol'], specs: spec([['Işık akısı', '600 lm']]), colors: [C.sn!, C.bg!], tags: [] },
    ],
  },
  {
    slug: 'ayakli-lamba', name: 'Ayaklı lambalar', parent: 'aydinlatma', brand: 'lumen', shape: 'floorlamp',
    description: 'Geniş alanlar için çift yönlü aydınlatma.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Lumen Tall', typeName: 'ayaklı lamba', price: 24999, highlights: ['Yukarı ve aşağı aydınlatma', 'Uygulama kontrolü'], specs: spec([['Işık akısı', '2000 lm']]), colors: [C.sn!, C.bg!, C.ba!], tags: ['ozellik:uygulama'] },
    ],
  },
  {
    slug: 'supurge-aksesuarlari', name: 'Süpürge aksesuarları', parent: 'aksesuar', brand: 'cyclon', shape: 'tool',
    description: 'Başlıklar, stantlar ve yedek bataryalar.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Cyclon Işıklı Başlık', typeName: 'ışıklı temizleme başlığı', price: 5999, highlights: ['Görünmeyen tozları gösterir'], specs: spec([['Uyumluluk', 'Cyclon X7 / X9']]), colors: [C.sn!], tags: [] },
      { model: 'Cyclon Ayaklı Ünite', typeName: 'ayaklı şarj ünitesi', price: 6999, highlights: ['Duvara montaj gerektirmez'], specs: spec([['Uyumluluk', 'Cyclon X serisi']]), colors: [C.sn!], tags: [] },
      { model: 'Cyclon Yedek Batarya', typeName: 'tak-çıkar yedek batarya', price: 7999, highlights: ['Çalışma süresini iki katına çıkarır'], specs: spec([['Kapasite', '4000 mAh']]), colors: [C.sn!], tags: ['ozellik:kablosuz'] },
      { model: 'Cyclon Detaylı Temizlik Seti', typeName: 'detaylı temizlik seti', price: 4199, highlights: ['5 parça aksesuar'], specs: spec([['Parça', '5']]), colors: [C.ns!], tags: [] },
    ],
  },
  {
    slug: 'sac-bakim-aksesuarlari', name: 'Saç bakım aksesuarları', parent: 'aksesuar', brand: 'aeris', shape: 'case',
    description: 'Seyahat çantaları, stantlar ve ek başlıklar.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Aeris Seyahat Çantası', typeName: 'seyahat çantası', price: 2499, highlights: ['Isıya dayanıklı astar'], specs: spec([['Malzeme', 'Geri dönüştürülmüş kumaş']]), colors: [C.sn!, C.sp!], tags: ['ozellik:seyahat'] },
      { model: 'Aeris 30 mm Başlık', typeName: '30 mm bukle başlığı', price: 1999, highlights: ['Çift yönlü bukle'], specs: spec([['Çap', '30 mm']]), colors: [C.mb!], tags: [] },
    ],
  },
  {
    slug: 'filtreler', name: 'Yedek filtreler', parent: 'aksesuar', brand: 'purea', shape: 'filter',
    description: 'Hava temizleyiciniz için orijinal filtreler.',
    filterGroups: simpleGroups,
    models: [
      { model: 'Purea HEPA H13 Filtre', typeName: 'HEPA yedek filtre', price: 2999, highlights: ['12 aya kadar kullanım'], specs: spec([['Sınıf', 'H13']]), colors: [C.bg!], tags: [] },
      { model: 'Purea Karbon Filtre', typeName: 'aktif karbon filtre', price: 1999, highlights: ['Koku ve gazları azaltır'], specs: spec([['Tür', 'Aktif karbon']]), colors: [C.sn!], tags: [] },
      { model: 'Purea Kombi Filtre Seti', typeName: 'HEPA + karbon filtre seti', price: 4499, highlights: ['İki filtre bir arada'], specs: spec([['İçerik', 'HEPA + karbon']]), colors: [C.bg!], tags: [] },
    ],
  },
]

const parents = [
  { slug: 'supurge', name: 'Süpürge & ıslak zemin temizleyici', description: 'Kablosuz, robot, kablolu süpürgeler ve ıslak zemin temizleyiciler.', banner: 'hero-supurge' },
  { slug: 'sac-bakimi', name: 'Saç bakımı', description: 'Saç kurutma, şekillendirme ve düzleştirme teknolojileri.', banner: 'hero-sac' },
  { slug: 'agiz-bakimi', name: 'Ağız bakımı', description: 'Su jeti teknolojisiyle ağız bakımı.', banner: 'hero-agiz' },
  { slug: 'hava-kalitesi', name: 'Hava temizleyici & fan', description: 'Hava temizleyiciler, ısıtıcılar, nemlendiriciler ve fanlar.', banner: 'hero-hava' },
  { slug: 'aydinlatma', name: 'Aydınlatma', description: 'Gün ışığını takip eden akıllı lambalar.', banner: 'hero-aydinlatma' },
  { slug: 'aksesuar', name: 'Aksesuarlar', description: 'Başlıklar, filtreler, bataryalar ve çantalar.', banner: 'hero-supurge' },
] as const

const brandDefs: { slug: string; name: string; tagline: string; description: string; banner: string }[] = [
  { slug: 'cyclon', name: 'Cyclon', tagline: 'Siklon teknolojisiyle güçlü temizlik', description: 'Kablosuz, kablolu ve el süpürgelerinden oluşan Cyclon serisi, emiş gücünü kaybetmeyen siklon sistemine dayanır.', banner: 'hero-supurge' },
  { slug: 'orbit', name: 'Orbit', tagline: 'Siz yokken temizleyen robotlar', description: 'Orbit robot süpürgeler evinizi haritalandırır ve engelleri tanır.', banner: 'hero-supurge' },
  { slug: 'aquaflow', name: 'Aquaflow', tagline: 'Islak temizlikte yeni nesil', description: 'Aquaflow ıslak zemin temizleyiciler, kendi kendini temizleyen silindirlerle hijyen sağlar.', banner: 'hero-yikama' },
  { slug: 'aeris', name: 'Aeris', tagline: 'Hava akımıyla saç bakımı', description: 'Aeris kurutma ve şekillendirme ürünleri, aşırı ısı olmadan hava akımıyla çalışır.', banner: 'hero-sac' },
  { slug: 'sleek', name: 'Sleek', tagline: 'Isı yerine hava ile düzleştirme', description: 'Sleek düzleştiriciler, ıslak saçtan başlayarak kuruturken düzleştirir.', banner: 'hero-sac' },
  { slug: 'purea', name: 'Purea', tagline: 'Tüm odada temiz hava', description: 'Purea hava temizleyiciler, fanlar, ısıtıcılar ve nemlendiriciler HEPA filtrelerle çalışır.', banner: 'hero-hava' },
  { slug: 'lumen', name: 'Lumen', tagline: 'Gün ışığını takip eden ışık', description: 'Lumen lambalar, bulunduğunuz yerdeki gün ışığına göre renk sıcaklığını ayarlar.', banner: 'hero-aydinlatma' },
  { slug: 'dentra', name: 'Dentra', tagline: 'Su jetiyle ağız bakımı', description: 'Dentra ağız duşları, diş aralarını su jetiyle nazikçe temizler.', banner: 'hero-agiz' },
]

// ---------- üretim ----------
rmSync(catalogImgDir, { recursive: true, force: true })
rmSync(bannerImgDir, { recursive: true, force: true })
mkdirSync(catalogImgDir, { recursive: true })
mkdirSync(bannerImgDir, { recursive: true })
mkdirSync(dataDir, { recursive: true })

const writtenImages = new Set<string>()
function productImages(shape: Shape, c: Colorway, alt: string): ImageAsset[] {
  return ([1, 2, 3] as const).map((v) => {
    const file = `${shape}-${c.id}-${v}.svg`
    if (!writtenImages.has(file)) {
      writeFileSync(join(catalogImgDir, file), productSvg(shape, c, v))
      writtenImages.add(file)
    }
    const suffix = v === 1 ? '' : v === 2 ? ' – koyu zemin' : ' – yakın plan'
    return { src: `/images/catalog/${file}`, alt: `${alt}${suffix}`, credit: 'Özgün SVG çizim (DYSNKLON projesi)' }
  })
}

const banners: Record<string, Parameters<typeof bannerSvg>> = {
  'hero-yil-sonu': ['trio', ['#2f4a35', '#b87333', '#6b6b6b']],
  'hero-supurge': ['cyclone', ['#b87333', '#5fc2c9', '#c43a3a']],
  'hero-sac': ['ring', ['#4a2a3f', '#c47f4f', '#e05a4a']],
  'hero-hava': ['loop', ['#2a2a2a', '#5fc2c9', '#1f3a5f']],
  'hero-aydinlatma': ['light', ['#ffe9a8', '#b8bcc2', '#2a2a2a']],
  'hero-agiz': ['water', ['#5fc2c9', '#2f5fd0', '#f1f1f1']],
  'hero-yikama': ['water', ['#2f5fd0', '#5fc2c9', '#1b2a4a']],
  'hero-hediye': ['gift', ['#4a2a3f', '#b87333', '#1f3a5f']],
  'hero-faq': ['cyclone', ['#3b4cc0', '#c43a3a', '#d8dde2']],
}
for (const [name, args] of Object.entries(banners)) writeFileSync(join(bannerImgDir, `${name}.svg`), bannerSvg(...args))
const bannerImg = (name: string, alt: string): ImageAsset => ({ src: `/images/banners/${name}.svg`, alt, credit: 'Özgün SVG çizim (DYSNKLON projesi)' })

const products: Product[] = []
let n = 0
const baseDate = Date.parse('2026-12-01T09:00:00Z')

for (const sub of subs) {
  for (const m of sub.models) {
    const modelSlug = m.model.toLocaleLowerCase('tr-TR').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const siblingIds: { id: string; color: string }[] = m.colors.map((c, i) => ({ id: `vx-${String(n + 1 + i).padStart(3, '0')}`, color: c.label }))
    m.colors.forEach((c, ci) => {
      n += 1
      const id = `vx-${String(n).padStart(3, '0')}`
      const name = `DYSNKLON ${m.model} ${m.typeName} (${c.label})`
      const r = rand()
      const isNew = r < 0.22
      const hasCoupon = m.price >= 9000 && rand() < 0.45
      const hasDirect = !hasCoupon && rand() < 0.25
      const salePrice = hasCoupon ? round(m.price * (0.68 + rand() * 0.2), 1000) - 1 : hasDirect ? round(m.price * (0.82 + rand() * 0.1), 100) - 1 : null
      const couponCode = hasCoupon ? `VX${modelSlug.replace(/-/g, '').slice(0, 8).toUpperCase()}` : undefined
      const giftProbability = sub.parent === 'aksesuar' || m.price < 5000 ? 0 : 0.35
      const hasGift = rand() < giftProbability
      const stock = rand() < 0.08 ? 0 : Math.floor(5 + rand() * 120)
      const rating = Math.round((3.4 + rand() * 1.4) * 10) / 10
      const badges: ProductBadge[] = []
      if (hasCoupon) badges.push({ label: 'Kupon fırsatı', tone: 'coupon' })
      else if (rand() < 0.15) badges.push({ label: "Sadece DYSNKLON'da", tone: 'exclusive' })
      else if (rand() < 0.12) badges.push({ label: 'En çok satan', tone: 'bestseller' })
      const images = productImages(sub.shape, c, name)
      const giftItems = hasGift ? productImages(pick(['tool', 'case', 'stand', 'bottle'] as const), pick([C.sn!, C.bg!, C.sp!]), 'Hediye ürün').slice(0, 1) : undefined
      const tags = [...m.tags, `renk:${c.id}`]
      if (hasGift || m.price > 30000) tags.push('koleksiyon:hediye')
      const createdAt = new Date(baseDate - Math.floor(rand() * 200) * 86400000).toISOString()
      products.push({
        id,
        code: `${String(400000 + n * 137).slice(0, 6)}-0${1 + (n % 9)}`,
        name,
        model: m.model,
        slug: `${modelSlug}-${c.id}`,
        shortDescription: m.highlights.map((h) => h.replace(/\*\*/g, '')).join('. ') + '.',
        description: `${m.model}, ${sub.description.charAt(0).toLocaleLowerCase('tr-TR')}${sub.description.slice(1)} ${m.highlights.map((h) => h.replace(/\*\*/g, '')).join(', ')}.`,
        highlights: m.highlights,
        categorySlug: sub.parent,
        subcategorySlug: sub.slug,
        brandSlug: sub.brand,
        price: m.price,
        salePrice,
        ...(couponCode ? { couponCode } : {}),
        ...(hasGift ? { giftNote: `${round(m.price * 0.12, 1)} ₺ değerinde hediye aksesuar ile.`, gifts: giftItems } : {}),
        ...(m.contents ? { contentsNote: m.contents } : {}),
        ...(hasCoupon ? { campaignNote: 'Kampanya 31 Aralık (23:59) tarihine kadar geçerlidir ve stoklarla sınırlıdır.*' } : {}),
        images,
        specs: [...m.specs, { label: 'Renk', value: c.label }, { label: 'Garanti', value: '2 yıl' }],
        boxContents: m.contents ? ['Ana gövde', ...m.contents.split(' ve ')] : ['Ana gövde', 'Kullanım kılavuzu'],
        rating,
        reviewCount: Math.floor(20 + rand() * 2400),
        stock,
        featured: false,
        isNew,
        badges,
        color: c.label,
        colorCount: m.colors.length,
        colors: m.colors.map((x) => x.label),
        variants: siblingIds.filter((s) => s.id !== id).map((s) => ({ label: s.color, productId: s.id })),
        tags,
        createdAt,
      })
      void ci
    })
  }
}

// Tam 100 ürün garantisi
if (products.length < 100) throw new Error(`Ürün sayısı yetersiz: ${products.length}`)
products.length = 100
// Varyant bağlantılarını kesilen ürünlere göre temizle
const ids = new Set(products.map((p) => p.id))
for (const p of products) p.variants = (p.variants ?? []).filter((v) => ids.has(v.productId))

// Öne çıkanlar: her alt kategoriden en pahalı ilk ürün + kuponlular
const seenSub = new Set<string>()
for (const p of [...products].sort((a, b) => b.price - a.price)) {
  if (p.subcategorySlug && !seenSub.has(p.subcategorySlug) && p.stock > 0 && p.price > 9000) {
    p.featured = true
    seenSub.add(p.subcategorySlug)
  }
}

// ---------- kategoriler ----------
const categories: Category[] = []
parents.forEach((p, i) => {
  const firstChild = products.find((x) => x.categorySlug === p.slug)
  categories.push({
    id: `cat-${p.slug}`,
    name: p.name,
    slug: p.slug,
    description: p.description,
    image: firstChild?.images[0] ?? bannerImg(p.banner, p.name),
    heroImage: bannerImg(p.banner, `${p.name} – yakın plan makine detayı`),
    parentSlug: null,
    order: i + 1,
    filterGroups: [],
  })
})
subs.forEach((s, i) => {
  const first = products.find((x) => x.subcategorySlug === s.slug)
  if (!first) return
  categories.push({
    id: `cat-${s.slug}`,
    name: s.name,
    slug: s.slug,
    description: s.description,
    image: { ...first.images[0]!, alt: s.name },
    heroImage: bannerImg(parents.find((p) => p.slug === s.parent)!.banner, `${s.name} – yakın plan`),
    parentSlug: s.parent,
    order: i + 1,
    filterGroups: s.filterGroups,
  })
})

// ---------- markalar ----------
const brands: Brand[] = brandDefs.map((b) => ({
  id: `br-${b.slug}`,
  name: b.name,
  slug: b.slug,
  kind: 'brand',
  tagline: b.tagline,
  description: b.description,
  logo: { src: '/favicon.svg', alt: `${b.name} logosu` },
  heroImage: bannerImg(b.banner, `${b.name} serisi`),
}))
brands.push({
  id: 'br-hediye-koleksiyonu',
  name: 'Hediye koleksiyonu',
  slug: 'hediye-koleksiyonu',
  kind: 'collection',
  tagline: 'Hep istenilen o hediye.',
  description: 'Akıllı tasarımı güçlü performansla birleştiren, özenle seçilmiş hediye koleksiyonu.',
  logo: { src: '/favicon.svg', alt: 'Hediye koleksiyonu' },
  heroImage: bannerImg('hero-hediye', 'Hediye koleksiyonundaki makineler'),
  productTag: 'koleksiyon:hediye',
})

// ---------- kampanyalar ----------
const byId = (id: string): Product => products.find((p) => p.id === id)!
const discounted = (slugs: string[]): string[] =>
  products.filter((p) => slugs.includes(p.categorySlug) && p.salePrice !== null).map((p) => p.id)
const bundle = (id: string, title: string, a: string, b: string, ratio: number): Bundle => ({
  id,
  title,
  note: 'Birlikte alımlara özel | 31 Aralık 2026 tarihine kadar geçerlidir. Bu kampanya diğer kupon ve hediye kampanyalarıyla birleştirilemez.',
  productIds: [a, b],
  bundlePrice: round((byId(a).price + byId(b).price) * ratio, 1) - 1,
})
const stick = products.find((p) => p.subcategorySlug === 'kablosuz-supurge')!.id
const canister = products.find((p) => p.subcategorySlug === 'kablolu-supurge')!.id
const wrap = products.find((p) => p.subcategorySlug === 'sac-sekillendirme')!.id
const fan = products.find((p) => p.subcategorySlug === 'tasinabilir-fan')!.id
const dryer = products.find((p) => p.subcategorySlug === 'sac-kurutma')!.id
const straight = products.find((p) => p.subcategorySlug === 'sac-duzlestirici')!.id
const purifier = products.find((p) => p.subcategorySlug === 'hava-temizleyici')!.id
const filter = products.find((p) => p.subcategorySlug === 'filtreler')!.id

const allBundles = [
  bundle('bnd-1', `${byId(stick).model} + ${byId(canister).model}`, stick, canister, 0.72),
  bundle('bnd-2', `${byId(wrap).model} + ${byId(fan).model}`, wrap, fan, 0.82),
  bundle('bnd-3', `${byId(dryer).model} + ${byId(straight).model}`, dryer, straight, 0.8),
  bundle('bnd-4', `${byId(purifier).model} + ${byId(filter).model}`, purifier, filter, 0.85),
]
const start = '2026-12-01T00:00:00+03:00'
const end = '2026-12-31T23:59:00+03:00'
const campaigns: Campaign[] = [
  { id: 'cmp-1', slug: 'supurge-firsatlari', title: 'Süpürge ve ıslak zemin temizleyici fırsatları', subtitle: 'Yıl sonuna özel kupon ve hediyeler', description: 'Kablosuz, robot ve kablolu süpürgelerde sepette geçerli kupon fırsatları.', icon: 'stick', heroImage: bannerImg('hero-supurge', 'Süpürge fırsatları'), startsAt: start, endsAt: end, productIds: discounted(['supurge']), discountPercent: 30, active: true, bundles: [allBundles[0]!] },
  { id: 'cmp-2', slug: 'sac-bakimi-firsatlari', title: 'Saç bakımı fırsatları', subtitle: 'Hediye çanta ve başlıklarla', description: 'Kurutma, şekillendirme ve düzleştirme makinelerinde yıl sonu fırsatları.', icon: 'dryer', heroImage: bannerImg('hero-sac', 'Saç bakımı fırsatları'), startsAt: start, endsAt: end, productIds: discounted(['sac-bakimi']), discountPercent: 25, active: true, bundles: [allBundles[1]!, allBundles[2]!] },
  { id: 'cmp-3', slug: 'hava-kalitesi-firsatlari', title: 'Hava temizleyici fırsatları', subtitle: 'Temiz hava için kupon fırsatları', description: 'Hava temizleyici, ısıtıcı ve nemlendiricilerde yıl sonu fırsatları.', icon: 'purifier', heroImage: bannerImg('hero-hava', 'Hava temizleyici fırsatları'), startsAt: start, endsAt: end, productIds: discounted(['hava-kalitesi']), discountPercent: 20, active: true, bundles: [allBundles[3]!] },
  { id: 'cmp-4', slug: 'birlikte-al', title: 'Birlikte al fırsatları', subtitle: 'İki makineyi birlikte alın, daha az ödeyin', description: 'Seçili ürün çiftlerinde birlikte alımlara özel paket fiyatları.', icon: 'bundle', heroImage: bannerImg('hero-yil-sonu', 'Birlikte al fırsatları'), startsAt: start, endsAt: end, productIds: allBundles.flatMap((b) => b.productIds), discountPercent: 0, active: true, bundles: allBundles },
  { id: 'cmp-5', slug: 'aksesuar-firsatlari', title: 'Aksesuar fırsatları', subtitle: 'Makinenizi tamamlayın', description: 'Başlık, filtre ve bataryalarda seçili fırsatlar.', icon: 'tool', heroImage: bannerImg('hero-supurge', 'Aksesuar fırsatları'), startsAt: start, endsAt: end, productIds: products.filter((p) => p.categorySlug === 'aksesuar').map((p) => p.id), discountPercent: 15, active: true, bundles: [] },
]

// ---------- banner'lar (ana sayfa) ----------
const featuredStick = products.find((p) => p.subcategorySlug === 'kablosuz-supurge')!
const featuredRobot = products.find((p) => p.subcategorySlug === 'robot-supurge')!
const featuredWrap = products.find((p) => p.subcategorySlug === 'sac-sekillendirme')!
const featuredBrush = products.find((p) => p.subcategorySlug === 'sac-duzlestirici')!
const bannersOut: Banner[] = [
  { id: 'bn-hero-1', placement: 'home-hero', title: 'Hep istenilen o teknoloji.', titleEmphasis: 'Yıl sonu fırsatları', bullets: ['Vade farksız 9 taksit fırsatı', 'Alışveriş kredisi ile 36 aya varan vade seçeneği'], ctaLabel: 'Satın al', ctaHref: '/campaigns', image: bannerImg('hero-yil-sonu', 'Siyah zemin üzerinde üç makinenin yakın plan detayı'), theme: 'dark', order: 1 },
  { id: 'bn-hero-2', placement: 'home-hero', title: 'Siklon gücü, kablosuz özgürlük.', titleEmphasis: 'Yeni Cyclon X9', bullets: ['70 dakikaya kadar çalışma', 'Kupon ile sepette ek indirim'], ctaLabel: 'Keşfet', ctaHref: `/product/${featuredStick.id}`, image: bannerImg('hero-supurge', 'Siklon halkalarının yakın planı'), theme: 'dark', order: 2 },
  { id: 'bn-hero-3', placement: 'home-hero', title: 'Hava akımıyla şekillendirme.', titleEmphasis: 'Aeris saç bakımı', bullets: ['Aşırı ısı olmadan', 'Hediye seyahat çantası'], ctaLabel: 'İncele', ctaHref: '/category/sac-bakimi', image: bannerImg('hero-sac', 'Saç kurutma makinesi motorunun yakın planı'), theme: 'dark', order: 3 },
  { id: 'bn-feat-1', placement: 'home-featured', title: `Yeni ${featuredBrush.model}`, body: 'Aynı anda kurutun ve düzleştirin.', ctaLabel: 'Satın al', ctaHref: `/product/${featuredBrush.id}`, image: featuredBrush.images[1]!, theme: 'dark', order: 1 },
  { id: 'bn-feat-2', placement: 'home-featured', title: 'Hep istenilen o hediye.', body: 'Akıllı tasarımı güçlü performansla birleştiren hediye koleksiyonunu keşfedin.', ctaLabel: 'Satın al', ctaHref: '/brand/hediye-koleksiyonu', image: bannerImg('hero-hediye', 'Hediye koleksiyonundan makineler'), theme: 'light', order: 2 },
  { id: 'bn-disc-1', placement: 'home-discover', title: featuredStick.model, body: 'Serinin en güçlü ve en akıllı kablosuz süpürgesi.', ctaLabel: 'Satın al', ctaHref: `/product/${featuredStick.id}`, image: featuredStick.images[1]!, theme: 'light', order: 1 },
  { id: 'bn-disc-2', placement: 'home-discover', title: featuredRobot.model, body: 'Güçlü ve akıllı robot süpürge.', ctaLabel: 'Satın al', ctaHref: `/product/${featuredRobot.id}`, image: featuredRobot.images[1]!, theme: 'light', order: 2 },
  { id: 'bn-disc-3', placement: 'home-discover', title: featuredWrap.model, body: 'Tek tuşla mükemmel bukleler.', ctaLabel: 'Satın al', ctaHref: `/product/${featuredWrap.id}`, image: featuredWrap.images[1]!, theme: 'light', order: 3 },
]

// ---------- örnek yorumlar (kurgusal) ----------
const reviewTitles = ['Beklentimin üstünde', 'Çok memnunuz', 'Fiyatını hak ediyor', 'Hafif ve güçlü', 'Tavsiye ederim', 'Kullanımı çok kolay', 'Biraz gürültülü ama etkili', 'Harika tasarım']
const reviewBodies = [
  'Yaklaşık bir aydır kullanıyorum, günlük temizlikte işimi çok kolaylaştırdı.',
  'Evcil hayvanımızın tüylerini sorunsuz topluyor. Bataryası beklediğimden uzun gidiyor.',
  'Kutudan çıktığı gibi kullanmaya başladım, kurulumu birkaç dakika sürdü.',
  'Tasarımı çok şık, salonda göz önünde dursa bile rahatsız etmiyor.',
  'Önceki makineme göre belirgin şekilde daha güçlü. Sadece en yüksek modda biraz ses yapıyor.',
  'Hediye olarak aldım, çok beğenildi. Paketleme de özenliydi.',
]
const names = ['Deniz', 'Ayşe K.', 'Mehmet', 'Elif', 'Can', 'Zeynep T.', 'Burak', 'Selin']
const cities = ['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa', 'Eskişehir', undefined]
const reviews: Review[] = []
for (const p of products) {
  const count = 3 + Math.floor(rand() * 3)
  for (let i = 0; i < count; i++) {
    const rating = Math.max(1, Math.min(5, Math.round(p.rating + (rand() - 0.5) * 2))) as Review['rating']
    const city = pick(cities)
    reviews.push({
      id: `rv-${p.id}-${i + 1}`,
      productId: p.id,
      userId: 'seed',
      userName: pick(names),
      title: pick(reviewTitles),
      body: pick(reviewBodies),
      rating,
      ...(city ? { city } : {}),
      verifiedPurchase: rand() < 0.8,
      createdAt: new Date(baseDate - Math.floor(rand() * 120) * 86400000).toISOString(),
    })
  }
}

const popularSearches = [
  { label: 'Yıl Sonu Fırsatları', href: '/campaigns' },
  ...[featuredBrush, featuredStick, featuredWrap, featuredRobot].map((p) => ({ label: `Yeni ${p.name.replace(/ \(.*\)$/, '').replace('DYSNKLON ', 'DYSNKLON ')}`, href: `/product/${p.id}` })),
  { label: 'Hava temizleyiciler', href: '/category/hava-kalitesi' },
  { label: 'Saç kurutma makineleri', href: '/category/sac-bakimi/sac-kurutma' },
  { label: 'Yedek filtreler', href: '/category/aksesuar/filtreler' },
]

const write = (name: string, data: unknown): void => writeFileSync(join(dataDir, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`)
write('products', products)
write('categories', categories)
write('brands', brands)
write('campaigns', campaigns)
write('banners', bannersOut)
write('reviews', reviews)
write('popular-searches', popularSearches)

console.log(
  `Ürün: ${products.length}, kategori: ${categories.length} (${parents.length} üst), marka/koleksiyon: ${brands.length}, kampanya: ${campaigns.length}, paket: ${allBundles.length}, banner: ${bannersOut.length}, yorum: ${reviews.length}, görsel: ${writtenImages.size + Object.keys(banners).length}`,
)

// Süpürge aksesuarları sayfasının ürünleri (101 adet) ayrı betikte üretilir
execFileSync(process.execPath, [join(root, 'scripts/generate-accessories.mjs')], { stdio: 'inherit' })
execFileSync(process.execPath, [join(root, 'scripts/match-counts.mjs')], { stdio: 'inherit' })
