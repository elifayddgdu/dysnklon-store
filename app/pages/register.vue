<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useAuthStore } from '~/stores/auth'
definePageMeta({ layout: 'auth', middleware: ['guest'] })
useSeoMeta({ title: 'Üye ol', robots: 'noindex' })

const auth = useAuthStore()
const toast = useToast()
const route = useRoute()
const router = useRouter()

const { values, errors, touch, validate } = useFormValidation(
  { firstName: '', lastName: '', email: '', password: '', passwordAgain: '', terms: false, marketing: false },
  {
    firstName: [rules.required('Adınızı girin.'), rules.maxLength(40)],
    lastName: [rules.required('Soyadınızı girin.'), rules.maxLength(40)],
    email: [rules.required('E-posta adresinizi girin.'), rules.email()],
    password: [rules.required('Bir şifre belirleyin.'), rules.password()],
    passwordAgain: [rules.required('Şifrenizi tekrar girin.'), rules.sameAs('password', 'Şifreler eşleşmiyor.')],
    terms: [rules.required('Üyelik sözleşmesini onaylamanız gerekir.')],
  },
)
const loading = ref(false)
const formError = ref<string | null>(null)

async function submit(): Promise<void> {
  formError.value = null
  if (!validate()) return
  loading.value = true
  try {
    await auth.register({
      email: values.email.trim(),
      password: values.password,
      displayName: `${values.firstName.trim()} ${values.lastName.trim()}`,
      marketingOptIn: values.marketing,
    })
    toast.success('Hesabınız oluşturuldu. Hoş geldiniz!')
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/account'
    await router.replace(redirect)
  } catch (e) {
    formError.value = e instanceof Error ? e.message : 'Hesap oluşturulamadı.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="reg">
    <h1 class="reg__title">Üye ol</h1>
    <p class="reg__lead">Daha hızlı ödeme, sipariş takibi ve favoriler için bir DYSNKLON hesabı oluşturun.</p>
    <form class="reg__form" novalidate @submit.prevent="submit">
      <p v-if="formError" class="reg__error" role="alert">{{ formError }}</p>
      <div class="reg__two">
        <FormField label="Adı" :error="errors.firstName" required>
          <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.firstName" autocomplete="given-name" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('firstName')" /></template>
        </FormField>
        <FormField label="Soyadı" :error="errors.lastName" required>
          <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.lastName" autocomplete="family-name" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('lastName')" /></template>
        </FormField>
      </div>
      <FormField label="E-posta adresi" :error="errors.email" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('email')" /></template>
      </FormField>
      <FormField label="Şifre" :error="errors.password" hint="En az 8 karakter; harf ve rakam içermelidir." required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.password" type="password" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('password')" /></template>
      </FormField>
      <FormField label="Şifre (tekrar)" :error="errors.passwordAgain" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.passwordAgain" type="password" autocomplete="new-password" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('passwordAgain')" /></template>
      </FormField>
      <div>
        <BaseCheckbox v-model="values.terms">
          <NuxtLink to="/privacy" target="_blank">Üyelik sözleşmesini</NuxtLink> ve <NuxtLink to="/privacy" target="_blank">gizlilik politikasını</NuxtLink> okudum, kabul ediyorum.
        </BaseCheckbox>
        <p v-if="errors.terms" class="reg__field-error" role="alert">{{ errors.terms }}</p>
      </div>
      <BaseCheckbox v-model="values.marketing">Yeni teknolojiler, etkinlik davetleri ve kampanyalardan e-posta ile haberdar olmak istiyorum.</BaseCheckbox>
      <BaseButton type="submit" block :loading="loading">Hesap oluştur</BaseButton>
      <p class="reg__login">Zaten üye misiniz? <NuxtLink :to="{ path: '/login', query: $route.query }">Giriş yapın</NuxtLink></p>
    </form>
  </div>
</template>

<style scoped>
.reg { display: grid; gap: 16px; }
.reg__title { font-size: var(--fs-h2); }
.reg__lead { color: var(--c-text-muted); line-height: 1.6; }
.reg__form { display: grid; gap: 20px; margin-top: 8px; }
.reg__two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.reg__error { padding: 12px 14px; border-left: 4px solid var(--c-danger); background: #fdecea; color: var(--c-danger); font-size: var(--fs-small); }
.reg__field-error { margin-top: 8px; color: var(--c-danger); font-size: var(--fs-xs); }
.reg__login { text-align: center; font-size: var(--fs-small); }
@media (max-width: 479px) {
  .reg__two { grid-template-columns: 1fr; }
}
</style>
