const MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir: "Süpürge" → "supurge" */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]|i̇/g, (ch) => MAP[ch] ?? ch)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

/** Arama terimini kelimelere böler; tüm kelimeler metinde geçmelidir. */
export function matchesAll(haystack: string, query: string): boolean {
  const h = normalize(haystack)
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => h.includes(word))
}
