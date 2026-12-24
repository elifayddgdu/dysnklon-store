import { useAuthStore } from '~/stores/auth'

/** Giriş gerektiren sayfalar. Bu sayfalar CSR olduğundan kontrol tarayıcıda yapılır. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.whenReady()
  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
