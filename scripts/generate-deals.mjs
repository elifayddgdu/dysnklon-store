// "Öne çıkan fırsatlar" kartları için özgün SVG görselleri (makine + aksesuarlar).
// Çalıştırma: node scripts/generate-deals.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const out = (name, body) =>
  writeFileSync(
    fileURLToPath(new URL(`../app/public/images/deals/${name}.svg`, import.meta.url)),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 503"><rect width="400" height="503" fill="#f7f7f7"/>${body}</svg>\n`,
  )
const at = (x, y, inner, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`
const rect = (x, y, w, h, rx, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`
const circle = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`
const dark = '#26272b'

// Aksesuarlar (merkezleri 0,0)
const crevice = (a) => rect(-7, -44, 14, 66, 3, '#5d6066') + `<path d="M-7 22 L7 22 L4 46 L-4 40 Z" fill="${dark}"/>` + rect(-9, -48, 18, 12, 3, a)
const brush = (a) => rect(-10, -22, 20, 34, 6, dark) + rect(-8, -28, 16, 10, 3, a) + [-8, -4, 0, 4, 8].map((x) => `<path d="M${x} 12 l${x / 3} 20" stroke="#44464c" stroke-width="2.5"/>`).join('')
const wand = (a) => rect(-6, -40, 12, 80, 5, '#8b8f96') + rect(-9, -44, 18, 18, 4, a) + rect(-8, 30, 16, 16, 4, dark)
const miniHead = (a) => rect(-34, -14, 68, 30, 12, dark) + rect(-28, -10, 56, 9, 4, a) + rect(-9, -34, 18, 22, 5, '#8b8f96') + rect(-28, 12, 56, 5, 2, '#77797f')
const floorHead = (a, roller) =>
  rect(-12, -36, 24, 30, 7, '#8b8f96') + rect(-58, -12, 116, 46, 16, dark) + rect(-50, -4, 100, 20, 10, roller) +
  [-40, -20, 0, 20, 40].map((x) => `<path d="M${x - 5} -4 l10 20" stroke="#ffffff" stroke-opacity=".35" stroke-width="4"/>`).join('') + rect(-46, 22, 92, 6, 3, a)
const laser = (x, y) =>
  Array.from({ length: 160 }, (_, i) => {
    const t = (i * 0.618034) % 1 // ışığın kaynağından uzaklık
    const s = ((i * 0.754877) % 1) - 0.5 // koni içindeki yayılım
    return circle((x - 112 * t).toFixed(1), (y + 14 * t + s * (8 + 44 * t)).toFixed(1), 0.9 + (i % 3) * 0.45, '#3fc653')
  }).join('')

// Kablosuz makine
const stick = (body, accent, tube) =>
  rect(-7, -20, 14, 252, 5, tube) +
  rect(-26, -92, 52, 66, 16, body) +
  [-18, -6, 6, 18].map((x) => `<path d="M${x} -90 q-4 -20 4 -26 q10 6 4 26 Z" fill="${accent}"/>`).join('') +
  circle(0, -60, 17, accent) + circle(0, -60, 9, '#5fc2c9') +
  rect(-19, -32, 38, 50, 9, '#dfe3e7') + rect(-13, -24, 26, 34, 6, accent) +
  rect(24, -74, 16, 62, 7, dark) + rect(20, -18, 30, 26, 7, body)

// Kablolu (küre) makine
const canister = (body, accent) =>
  `<path d="M70 -20 C 150 -40 128 -190 92 -250" fill="none" stroke="#3a3c41" stroke-width="13" stroke-linecap="round"/>` +
  [[-58, -58, -38], [-24, -80, -14], [14, -82, 12], [50, -64, 34]].map(([x, y, r]) => at(x, y, rect(-18, -30, 36, 58, 16, accent) + rect(-10, -40, 20, 16, 6, body), r)).join('') +
  `<ellipse cx="18" cy="14" rx="102" ry="82" fill="${body}"/>` +
  `<path d="M52 -50 Q122 -26 118 34 Q84 -14 34 -24 Z" fill="${accent}" opacity=".9"/>` +
  circle(-12, 22, 68, dark) +
  Array.from({ length: 24 }, (_, i) => at(-12, 22, rect(-3, -60, 6, 34, 3, accent), i * 15)).join('') +
  circle(-12, 22, 22, body) + circle(-12, 22, 9, accent)

out('sphere', [
  at(100, 92, crevice('#7b4fa3')), at(150, 76, brush('#7b4fa3')), at(290, 108, floorHead('#7b4fa3', '#9b6bc4'), -20),
  at(188, 372, canister('#c3c7cc', '#7b4fa3')),
].join(''))

out('x7-detect', [
  at(54, 78, crevice('#e2b912')), at(106, 66, miniHead('#e2b912')), at(54, 176, brush('#e2b912')), at(108, 160, wand('#e2b912')),
  laser(172, 410), at(276, 164, stick('#9aa0a6', '#e2b912', '#3a3c41'), 16), at(224, 424, floorHead('#e2b912', '#e2b912'), 16),
  at(342, 368, miniHead('#e2b912'), 18),
].join(''))

out('x7-aqua', [
  at(54, 82, crevice('#2f5fd0')), at(108, 86, wand('#2f5fd0')), at(54, 190, brush('#2f5fd0')), at(108, 188, miniHead('#2f5fd0')),
  at(78, 274, floorHead('#2f5fd0', '#e2b912'), 0, 0.65),
  at(268, 162, stick('#1b2a4a', '#2f5fd0', '#3a3c41'), 14), at(220, 424, floorHead('#dfe3e7', '#2f5fd0'), 14, 1.18),
  at(342, 396, miniHead('#2f5fd0'), 16),
].join(''))

out('sphere-konik', [
  at(72, 70, miniHead('#e2b912')), at(70, 140, brush('#e2b912')), at(72, 232, crevice('#e2b912')),
  laser(262, 148), at(298, 106, floorHead('#e2b912', '#e2b912'), -22),
  at(188, 372, canister('#9aa0a6', '#e2b912')),
].join(''))
