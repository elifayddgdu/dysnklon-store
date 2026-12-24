<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useAuthStore } from '~/stores/auth'
definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Profilim', robots: 'noindex' })

const auth = useAuthStore()
const toast = useToast()
const { values, errors, touch, validate } = useFormValidation(
  { displayName: auth.displayName, phone: auth.profile?.phone ?? '', marketingOptIn: auth.profile?.marketingOptIn ?? false },
  { displayName: [rules.required('Adınızı ve soyadınızı girin.'), rules.minLength(3), rules.maxLength(80)], phone: [rules.phoneTR()] },
)
const saving = ref(false)
const resetSending = ref(false)

async function save(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    await auth.updateProfile({ displayName: values.displayName.trim(), phone: values.phone.trim() || undefined, marketingOptIn: values.marketingOptIn })
    toast.success('Profil bilgileriniz güncellendi.')
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Profil güncellenemedi.')
  } finally {
    saving.value = false
  }
}

async function sendReset(): Promise<void> {
  if (!auth.user) return
  resetSending.value = true
  try {
    await auth.resetPassword(auth.user.email)
    toast.success('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.')
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Bağlantı gönderilemedi.')
  } finally {
    resetSending.value = false
  }
}
</script>

<template>
  <div class="prof">
    <h1 class="prof__title">Profilim</h1>
    <form class="prof__card" novalidate @submit.prevent="save">
      <FormField label="E-posta adresi" hint="E-posta adresi değiştirilemez.">
        <template #default="{ id, describedBy }"><BaseInput :id="id" :model-value="auth.user?.email ?? ''" disabled :aria-describedby="describedBy" /></template>
      </FormField>
      <FormField label="Ad soyad" :error="errors.displayName" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.displayName" autocomplete="name" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('displayName')" /></template>
      </FormField>
      <FormField label="Cep telefonu (5XXXXXXXXX)" :error="errors.phone">
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.phone" type="tel" inputmode="numeric" maxlength="10" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('phone')" /></template>
      </FormField>
      <BaseCheckbox v-model="values.marketingOptIn">Kampanya ve yeniliklerden e-posta ile haberdar olmak istiyorum.</BaseCheckbox>
      <BaseButton type="submit" :loading="saving" class="prof__save">Kaydet</BaseButton>
    </form>
    <section class="prof__card" aria-labelledby="prof-sec">
      <h2 id="prof-sec" class="prof__h2">Güvenlik</h2>
      <p>Şifrenizi değiştirmek için e-posta adresinize bir sıfırlama bağlantısı gönderebiliriz.</p>
      <BaseButton variant="outline" size="sm" :loading="resetSending" @click="sendReset">Şifre sıfırlama bağlantısı gönder</BaseButton>
    </section>
  </div>
</template>

<style scoped>
.prof { display: grid; gap: 24px; }
.prof__title { font-size: var(--fs-h1); }
.prof__card { display: grid; gap: 20px; max-width: 640px; padding: 28px; border: 1px solid var(--c-border); background: var(--c-white); }
.prof__h2 { font-size: 1.375rem; }
.prof__save { justify-self: start; }
</style>
