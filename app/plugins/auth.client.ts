import { watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useAddressesStore } from '~/stores/addresses'
import { useOrdersStore } from '~/stores/orders'

/** Oturumu başlatır; kullanıcı değişince sepet/favori gibi kullanıcıya özel verileri yeniden yükler. */
export default defineNuxtPlugin({
  name: 'auth',
  dependsOn: ['backend'],
  setup() {
    const auth = useAuthStore()
    const cart = useCartStore()
    const favorites = useFavoritesStore()
    auth.init()
    watch(
      () => auth.user?.uid ?? null,
      async (uid, previous) => {
        if (previous && !uid) {
          cart.resetLocal()
          favorites.reset()
          useAddressesStore().reset()
          useOrdersStore().reset()
        }
        await Promise.allSettled([cart.load(), favorites.load()])
      },
    )
    // İlk yükleme (oturum yoksa watch tetiklenmez)
    void auth.whenReady().then(() => {
      if (!auth.user) void cart.load()
    })
  },
})
