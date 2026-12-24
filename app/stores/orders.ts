import { useBackend } from '~/composables/useBackend'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AddressInput, DeliveryOption, Order, PaymentMethod } from '~/types'
import { makeOrderNumber } from '~/utils/cart'
import { useAuthStore } from './auth'
import { useCartStore } from './cart'

export interface CheckoutInput {
  contactEmail: string
  contactPhone: string
  shippingAddress: AddressInput
  deliveryOption: DeliveryOption
  paymentMethod: PaymentMethod
}

/** Ödeme simülasyonu: gerçek banka/ödeme sağlayıcısı yoktur, kart bilgisi istenmez ve saklanmaz. */
const SIMULATED_PAYMENT_MS = 1500

export const useOrdersStore = defineStore('orders', () => {
  const list = ref<Order[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    const auth = useAuthStore()
    if (!auth.user) return
    loading.value = true
    error.value = null
    try {
      list.value = await useBackend().data.listOrders(auth.user.uid)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Siparişler yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function get(id: string): Promise<Order | null> {
    const auth = useAuthStore()
    if (!auth.user) return null
    return list.value.find((o) => o.id === id || o.orderNumber === id) ?? (await useBackend().data.getOrder(auth.user.uid, id))
  }

  async function placeOrder(input: CheckoutInput): Promise<Order> {
    const auth = useAuthStore()
    const cart = useCartStore()
    if (!auth.user) throw new Error('Sipariş vermek için giriş yapın.')
    if (cart.isEmpty) throw new Error('Sepetiniz boş.')
    await new Promise((r) => setTimeout(r, SIMULATED_PAYMENT_MS))
    const order = await useBackend().data.createOrder({
      orderNumber: makeOrderNumber(),
      userId: auth.user.uid,
      items: cart.items.map((i) => ({ ...i })),
      totals: cart.totals,
      couponCodes: [...cart.couponCodes],
      shippingAddress: input.shippingAddress,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      deliveryOption: input.deliveryOption,
      paymentMethod: input.paymentMethod,
      status: 'preparing',
      createdAt: new Date().toISOString(),
    })
    list.value = [order, ...list.value]
    cart.clear()
    return order
  }

  function reset(): void {
    list.value = []
  }

  return { list, loading, error, load, get, placeOrder, reset }
})
