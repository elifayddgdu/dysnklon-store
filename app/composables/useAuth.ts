import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '~/stores/auth'

/** Bileşenler için auth kısayolları: giriş gerektiren eylemleri tek yerden yönetir. */
export function useAuth() {
  const store = useAuthStore()
  const { user, profile, isLoggedIn, ready, displayName } = storeToRefs(store)
  const ui = useUiStore()
  const toast = useToast()
  const router = useRouter()

  /** Girişliyse eylemi çalıştırır, değilse giriş penceresini açar. */
  async function requireLogin(reason: string, action: () => Promise<void> | void): Promise<void> {
    if (!store.isLoggedIn) {
      ui.openLogin(reason)
      return
    }
    await action()
  }

  async function logout(): Promise<void> {
    await store.logout()
    toast.info('Oturumunuz kapatıldı.')
    await router.push('/')
  }

  return { user, profile, isLoggedIn, ready, displayName, requireLogin, logout, store }
}
