<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useBackend } from '~/composables/useBackend'
import { useAuthStore } from '~/stores/auth'
import { ref } from 'vue'

const emit = defineEmits<{ success: [] }>()
const auth = useAuthStore()
const toast = useToast()
const isLocal = computed(() => useNuxtApp().$backend && useBackend().mode === 'local')

const { values, errors, touch, validate } = useFormValidation(
  { email: '', password: '' },
  { email: [rules.required('E-posta adresinizi girin.'), rules.email()], password: [rules.required('Şifrenizi girin.')] },
)
const loading = ref(false)
const formError = ref<string | null>(null)

async function submit(): Promise<void> {
  formError.value = null
  if (!validate()) return
  loading.value = true
  try {
    await auth.login(values.email, values.password)
    toast.success('Hoş geldiniz! Giriş yaptınız.')
    emit('success')
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'Giriş yapılamadı.'
  } finally {
    loading.value = false
  }
}

async function google(): Promise<void> {
  formError.value = null
  loading.value = true
  try {
    await auth.loginWithGoogle()
    toast.success('Google hesabınızla giriş yaptınız.')
    emit('success')
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'Google ile giriş yapılamadı.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="login-form" novalidate @submit.prevent="submit">
    <p v-if="formError" class="login-form__error" role="alert">{{ formError }}</p>
    <FormField label="E-posta adresi" :error="errors.email" required>
      <template #default="{ id, describedBy, invalid }">
        <BaseInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('email')" />
      </template>
    </FormField>
    <FormField label="Şifre" :error="errors.password" required>
      <template #default="{ id, describedBy, invalid }">
        <BaseInput :id="id" v-model="values.password" type="password" autocomplete="current-password" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('password')" />
      </template>
    </FormField>
    <NuxtLink to="/forgot-password" class="login-form__forgot">Şifrenizi mi unuttunuz?</NuxtLink>
    <BaseButton type="submit" block :loading="loading">Giriş yap</BaseButton>
    <div class="login-form__or"><span>veya</span></div>
    <BaseButton type="button" variant="outline" block :disabled="loading" @click="google">Google ile devam et</BaseButton>
    <p v-if="isLocal" class="login-form__note">Demo modu: Google ile giriş için Firebase yapılandırması gerekir.</p>
    <p class="login-form__register">Hesabınız yok mu? <NuxtLink to="/register">Üye olun</NuxtLink></p>
  </form>
</template>

<style scoped>
.login-form { display: grid; gap: 20px; }
.login-form__error { padding: 12px 14px; border-left: 4px solid var(--c-danger); background: #fdecea; color: var(--c-danger); font-size: var(--fs-small); }
.login-form__forgot { justify-self: start; font-size: var(--fs-small); text-underline-offset: 3px; }
.login-form__or { display: flex; align-items: center; gap: 12px; color: var(--c-text-muted); font-size: var(--fs-small); }
.login-form__or::before, .login-form__or::after { content: ''; flex: 1; height: 1px; background: var(--c-border); }
.login-form__note { font-size: var(--fs-xs); color: var(--c-text-muted); text-align: center; }
.login-form__register { text-align: center; font-size: var(--fs-small); }
</style>
