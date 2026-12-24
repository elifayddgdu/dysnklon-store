import type { OrderStatus, PaymentMethod } from '~/types'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim edildi',
  cancelled: 'İptal edildi',
}

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  'card-demo': 'Kart (demo)',
  'bank-transfer': 'Havale / EFT',
  'cash-on-delivery': 'Kapıda ödeme',
}

/**
 * Sipariş durumu simülasyonu: gerçek bir lojistik sistemi olmadığından durum,
 * sipariş tarihinden geçen süreye göre gösterilir (Firestore'daki kayıt "preparing" kalır).
 */
export function displayStatus(status: OrderStatus, createdAt: string, now = Date.now()): OrderStatus {
  if (status !== 'preparing') return status
  const hours = (now - Date.parse(createdAt)) / 3_600_000
  if (hours > 72) return 'delivered'
  if (hours > 24) return 'shipped'
  return 'preparing'
}
