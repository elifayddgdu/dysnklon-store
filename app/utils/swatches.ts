/** Renk filtresindeki iki tonlu yuvarlaklar: etiket → [gövde, vurgu] */
const SWATCHES: Record<string, [string, string]> = {
  'siyah-nikel': ['#2b2b2d', '#2b2b2d'],
  'siyah-bakir': ['#1f1f21', '#c07a4a'],
  'mor-bakir': ['#4a2a3f', '#c47f4f'],
  'prusya-bakir': ['#1f3a5f', '#c8813f'],
  'gumus-mor': ['#c3c7cc', '#7b4fa3'],
  'beyaz-gumus': ['#d4d6d9', '#d4d6d9'],
  'beyaz-altin': ['#f3f3f0', '#c9a24a'],
  'lacivert-kobalt': ['#1b2a4a', '#111216'],
  'nikel-sari': ['#f0b43c', '#f0b43c'],
  'kirmizi-kadife': ['#7e1a2a', '#d4a373'],
  'seramik-pembe': ['#efc4bf', '#b98a6b'],
  'tas-yesil': ['#d8d3c8', '#7a9a7e'],
}

export function swatchStyle(tag: string): { background: string } {
  const [a, b] = SWATCHES[tag.replace('renk:', '')] ?? ['#9aa0a6', '#9aa0a6']
  return { background: `linear-gradient(90deg, ${a} 50%, ${b} 50%)` }
}

const LABELS: Record<string, string> = {
  'siyah-nikel': 'Siyah / Nikel', 'siyah-bakir': 'Siyah / Bakır', 'mor-bakir': 'Mürdüm / Bakır', 'prusya-bakir': 'Prusya mavisi / Bakır',
  'gumus-mor': 'Gümüş / Mor', 'beyaz-gumus': 'Beyaz / Gümüş', 'beyaz-altin': 'Beyaz / Altın', 'lacivert-kobalt': 'Lacivert / Kobalt',
  'nikel-sari': 'Sarı / Nikel', 'kirmizi-kadife': 'Kırmızı kadife', 'seramik-pembe': 'Seramik pembe', 'tas-yesil': 'Taş / Adaçayı',
}

export function colorLabel(tag: string): string {
  const key = tag.replace('renk:', '')
  return LABELS[key] ?? key
}
