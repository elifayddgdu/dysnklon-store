import { useBackend } from '~/composables/useBackend'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { User } from '~/types'
import type { AuthUser } from '~/services/backend/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const profile = ref<User | null>(null)
  /** İlk oturum kontrolü tamamlandı mı (middleware bekler) */
  const ready = ref(false)
  let readyResolvers: (() => void)[] = []
  let unsubscribe: (() => void) | null = null
  /** Kayıt sürerken profili `register` yazar; dinleyici eksik bir profille üzerine yazmasın */
  let registering = false

  const isLoggedIn = computed(() => user.value !== null)
  const displayName = computed(() => profile.value?.displayName ?? user.value?.displayName ?? '')

  /** Uygulama açılışında bir kez çağrılır (auth.client plugin'i). */
  function init(): void {
    if (unsubscribe || import.meta.server) return
    const backend = useBackend()
    unsubscribe = backend.auth.onChange(async (u) => {
      user.value = u
      profile.value = null
      if (u && !registering) {
        try {
          profile.value = await backend.data.getUser(u.uid)
          if (!profile.value) {
            const created: User = { uid: u.uid, email: u.email, displayName: u.displayName, marketingOptIn: false, createdAt: new Date().toISOString() }
            await backend.data.saveUser(created)
            profile.value = created
          }
        } catch {
          // Profil okunamasa da oturum geçerlidir
        }
      }
      if (!ready.value) {
        ready.value = true
        readyResolvers.forEach((r) => r())
        readyResolvers = []
      }
    })
  }

  function whenReady(): Promise<void> {
    if (ready.value) return Promise.resolve()
    return new Promise((resolve) => readyResolvers.push(resolve))
  }

  async function login(email: string, password: string): Promise<void> {
    user.value = await useBackend().auth.login(email, password)
  }

  async function register(input: { email: string; password: string; displayName: string; phone?: string; marketingOptIn: boolean }): Promise<void> {
    registering = true
    try {
      const backend = useBackend()
      const u = await backend.auth.register(input.email, input.password, input.displayName)
      user.value = u
      const p: User = {
        uid: u.uid,
        email: u.email,
        displayName: input.displayName,
        marketingOptIn: input.marketingOptIn,
        createdAt: new Date().toISOString(),
        ...(input.phone ? { phone: input.phone } : {}),
      }
      await backend.data.saveUser(p)
      profile.value = p
    } finally {
      registering = false
    }
  }

  async function loginWithGoogle(): Promise<void> {
    user.value = await useBackend().auth.loginWithGoogle()
  }

  async function logout(): Promise<void> {
    await useBackend().auth.logout()
    user.value = null
    profile.value = null
  }

  async function resetPassword(email: string): Promise<void> {
    await useBackend().auth.resetPassword(email)
  }

  async function updateProfile(patch: { displayName: string; phone?: string; marketingOptIn: boolean }): Promise<void> {
    if (!user.value) throw new Error('Oturum bulunamadı.')
    const backend = useBackend()
    await backend.auth.updateDisplayName(patch.displayName)
    const next: User = {
      uid: user.value.uid,
      email: user.value.email,
      createdAt: profile.value?.createdAt ?? new Date().toISOString(),
      displayName: patch.displayName,
      marketingOptIn: patch.marketingOptIn,
      ...(patch.phone ? { phone: patch.phone } : {}),
    }
    await backend.data.saveUser(next)
    profile.value = next
    user.value = { ...user.value, displayName: patch.displayName }
  }

  return { user, profile, ready, isLoggedIn, displayName, init, whenReady, login, register, loginWithGoogle, logout, resetPassword, updateProfile }
})
