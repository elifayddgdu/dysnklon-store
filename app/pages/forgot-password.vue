<script setup lang="ts">
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useAuthStore } from '~/stores/auth'
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Şifre sıfırlama', robots: 'noindex' })

const auth = useAuthStore()
const { values, errors, touch, validate } = useFormValidation({ email: '' }, { email: [rules.required('E-posta adresinizi girin.'), rules.email()] })
const loading = ref(false)
const sent = ref(false)
const formError = ref<string | null>(null)

async function submit(): Promise<void> {
  formError.value = null
  if (!validate()) return
  loading.value = true
  try {
    await auth.resetPassword(values.email.trim())
    sent.value = true
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'Bağlantı gönderilemedi.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="fp">
    <h1 class="fp__title">Şifrenizi mi unuttunuz?</h1>
    <template v-if="!sent">
      <p class="fp__lead">Hesabınıza kayıtlı e-posta adresini girin; şifre sıfırlama bağlantısı gönderelim.</p>
      <form class="fp__form" novalidate @submit.prevent="submit">
        <p v-if="formError" class="fp__error" role="alert">{{ formError }}</p>
        <FormField label="E-posta adresi" :error="errors.email" required>
          <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('email')" /></template>
        </FormField>
        <BaseButton type="submit" block :loading="loading">Sıfırlama bağlantısı gönder</BaseButton>
      </form>
    </template>
    <div v-else class="fp__sent" role="status">
      <BaseIcon name="mail" :size="40" :stroke-width="1.2" />
      <p>Bu e-posta adresiyle kayıtlı bir hesap varsa, şifre sıfırlama bağlantısı <strong>{{ values.email }}</strong> adresine gönderildi. Gelen kutunuzu ve istenmeyen klasörünü kontrol edin.</p>
    </div>
    <NuxtLink to="/login" class="fp__back">← Giriş ekranına dön</NuxtLink>
  </div>
</template>

<style scoped>
.fp { display: grid; gap: 20px; }
.fp__title { font-size: var(--fs-h2); }
.fp__lead { color: var(--c-text-muted); line-height: 1.6; }
.fp__form { display: grid; gap: 20px; }
.fp__error { color: var(--c-danger); font-size: var(--fs-small); }
.fp__sent { display: grid; gap: 12px; padding: 20px; background: var(--c-bg-soft); line-height: 1.6; }
.fp__back { font-size: var(--fs-small); }
</style>
