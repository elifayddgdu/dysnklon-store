import type { CartItem, CartTotals, Product } from '~/types'

export const MAX_PER_ITEM = 5

/** Üründen sepet satırı oluşturur. Kuponsuz indirimler doğrudan birim fiyata yansır. */
export function toCartItem(p: Product, quantity = 1): CartItem {
  const direct = p.salePrice !== null && !p.couponCode ? p.salePrice : p.price
  const image = p.images[0] ?? { src: '/images/placeholder-stick.svg', alt: p.name }
  return {
    productId: p.id,
    code: p.code,
    name: p.name,
    slug: p.slug,
    image,
    unitPrice: direct,
    listPrice: p.price,
    regularUnitPrice: direct,
    quantity: Math.min(quantity, Math.min(MAX_PER_ITEM, p.stock)),
    maxQuantity: Math.max(1, Math.min(MAX_PER_ITEM, p.stock)),
    ...(p.contentsNote ? { contentsNote: p.contentsNote } : {}),
    ...(p.giftNote ? { giftNote: p.giftNote, giftAccepted: false } : {}),
    ...(p.couponCode && p.salePrice !== null ? { couponCode: p.couponCode, couponPrice: p.salePrice } : {}),
  }
}

/** Sepet toplamları. Kupon indirimi paket fiyatlı satırlara uygulanmaz (kampanyalar birleştirilemez). */
export function computeTotals(items: CartItem[], couponCodes: string[]): CartTotals {
  let subtotal = 0
  let discount = 0
  let itemCount = 0
  for (const i of items) {
    subtotal += i.listPrice * i.quantity
    discount += (i.listPrice - i.unitPrice) * i.quantity
    if (!i.bundleId && i.couponCode && i.couponPrice !== undefined && couponCodes.includes(i.couponCode)) {
      discount += Math.max(0, i.unitPrice - i.couponPrice) * i.quantity
    }
    itemCount += i.quantity
  }
  const shipping = 0
  return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping), itemCount }
}

/** VX-20261221-4821 biçiminde sipariş numarası */
export function makeOrderNumber(date = new Date()): string {
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, '')
  const rnd = Math.floor(1000 + Math.random() * 9000)
  return `VX-${ymd}-${rnd}`
}
