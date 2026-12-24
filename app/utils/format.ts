const priceFormatter = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 55999 → "55.999,00 ₺" (referanstaki biçim: tutar + boşluk + ₺) */
export function formatPrice(amount: number): string {
  return `${priceFormatter.format(amount)} ₺`
}

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Istanbul',
})

/** ISO tarih → "20 Aralık 2026" (SSR/CSR aynı sonucu versin diye saat dilimi sabit) */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso))
}
