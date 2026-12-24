/** Özgün çizgi ikon seti (24×24, 1.5px kontur). `fill: true` olanlar dolgulu çizilir. */
export interface IconDef {
  paths: string[]
  fill?: boolean
}

const circle = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`

export const icons = {
  search: { paths: [circle(10.5, 10.5, 6.5), 'M15.5 15.5L21 21'] },
  basket: { paths: ['M3.5 9.5h17l-1.8 10H5.3z', 'M7.5 9.5a4.5 4.5 0 0 1 9 0'] },
  menu: { paths: ['M3 6h18', 'M3 12h18', 'M3 18h18'] },
  close: { paths: ['M5 5l14 14', 'M19 5L5 19'] },
  'chevron-down': { paths: ['M6 9l6 6 6-6'] },
  'chevron-up': { paths: ['M6 15l6-6 6 6'] },
  'chevron-right': { paths: ['M9 6l6 6-6 6'] },
  'chevron-left': { paths: ['M15 6l-6 6 6 6'] },
  'arrow-right': { paths: ['M4 12h15', 'M13 6l6 6-6 6'] },
  check: { paths: ['M5 12.5l4.5 4.5L19 7.5'] },
  plus: { paths: ['M12 5v14', 'M5 12h14'] },
  minus: { paths: ['M5 12h14'] },
  trash: { paths: ['M4 7h16', 'M10 7V4h4v3', 'M6 7l1 13h10l1-13', 'M10 11v5', 'M14 11v5'] },
  clock: { paths: [circle(12, 12, 8.5), 'M12 7.5V12l3 2'] },
  lock: { paths: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'] },
  user: { paths: [circle(12, 8, 4), 'M4 21a8 8 0 0 1 16 0'] },
  heart: { paths: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'] },
  'heart-filled': { paths: ['M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'], fill: true },
  truck: { paths: ['M2 6h12v10H2z', 'M14 10h4l3 3v3h-7', circle(6, 18, 1.8), circle(17, 18, 1.8)] },
  return: { paths: ['M4 10h11a5 5 0 0 1 0 10H9', 'M8 6l-4 4 4 4'] },
  card: { paths: ['M3 6h18v12H3z', 'M3 10h18', 'M6 14.5h4'] },
  shield: { paths: ['M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', 'M8.5 12l2.5 2.5 4.5-5'] },
  phone: { paths: ['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z'] },
  mail: { paths: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'] },
  chat: { paths: ['M4 5h16v11H9l-5 4z', 'M8 10h8', 'M8 13h5'] },
  info: { paths: [circle(12, 12, 8.5), 'M12 11v5.5', 'M12 7.5v.5'] },
  sliders: { paths: ['M4 7h9', 'M17 7h3', 'M15 5v4', 'M4 17h3', 'M11 17h9', 'M9 15v4'] },
  pause: { paths: ['M9 6v12', 'M15 6v12'] },
  play: { paths: ['M8 5l11 7-11 7z'], fill: true },
  zoom: { paths: [circle(10.5, 10.5, 6.5), 'M15.5 15.5L21 21', 'M10.5 7.5v6', 'M7.5 10.5h6'] },
  location: { paths: ['M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z', circle(12, 10, 2.2)] },
  globe: { paths: [circle(12, 12, 9), 'M3 12h18', 'M12 3c3 3 3 15 0 18', 'M12 3c-3 3-3 15 0 18'] },
  star: { paths: ['M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'], fill: true },
  logout: { paths: ['M14 4h5v16h-5', 'M10 8l-4 4 4 4', 'M6 12h10'] },
  'clear-circle': { paths: [circle(12, 12, 9), 'M9 9l6 6', 'M15 9l-6 6'] },
  'user-check': { paths: [circle(10, 8, 3.5), 'M3.5 20a6.5 6.5 0 0 1 13 0', 'M16 11l2 2 3.5-3.5'] },
  gift: { paths: ['M4 10h16v10H4z', 'M3 7h18v3H3z', 'M12 7v13', 'M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1'] },
} as const satisfies Record<string, IconDef>

export type IconName = keyof typeof icons
