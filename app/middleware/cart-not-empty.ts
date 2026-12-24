import { useToast } from '~/composables/useToast'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'

/** Sepet boşsa ödeme ekranına geçişi engeller. */
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  await useAuthStore().whenReady()
  const cart = useCartStore()
  if (!cart.loaded) await cart.load()
  if (cart.isEmpty) {
    useToast().info('Ödeme adımına geçmek için sepetinize ürün ekleyin.')
    return navigateTo('/cart')
  }
})
