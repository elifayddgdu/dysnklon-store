<script setup lang="ts">
import { useBackend } from '~/composables/useBackend'
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Giriş yap', robots: 'noindex' })

const route = useRoute()
const router = useRouter()
const redirect = computed(() => (typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/account'))
const isLocal = ref(false)
onMounted(() => (isLocal.value = useBackend().mode === 'local'))

function done(): void {
  void router.replace(redirect.value)
}
</script>

<template>
  <div class="auth-page">
    <h1 class="auth-page__title">Giriş yap</h1>
    <p class="auth-page__lead">Siparişlerinizi takip etmek, adreslerinizi ve favorilerinizi yönetmek için hesabınıza giriş yapın.</p>
    <p v-if="isLocal" class="auth-page__demo" role="note">
      <BaseIcon name="info" :size="18" /> Demo modu: Firebase yapılandırılmadığı için hesaplar bu tarayıcıda saklanır. Yeni bir hesap oluşturarak deneyebilirsiniz.
    </p>
    <LoginForm @success="done" />
  </div>
</template>

<style scoped>
.auth-page { display: grid; gap: 20px; }
.auth-page__title { font-size: var(--fs-h2); }
.auth-page__lead { color: var(--c-text-muted); line-height: 1.6; }
.auth-page__demo { display: flex; gap: 8px; padding: 12px 14px; background: var(--c-blue-soft); color: var(--c-blue); font-size: var(--fs-small); line-height: 1.5; }
</style>
