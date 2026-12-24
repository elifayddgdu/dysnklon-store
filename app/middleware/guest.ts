import { useAuthStore } from '~/stores/auth'

/** Giriş yapmış kullanıcıları giriş/kayıt ekranlarından uzaklaştırır. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.whenReady()
  if (auth.isLoggedIn) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/account'
    return navigateTo(redirect)
  }
})
