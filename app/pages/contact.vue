<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useFormValidation, rules } from '~/composables/useFormValidation'
useSeoMeta({ title: 'Bizimle iletişime geçin', description: 'DYSNKLON müşteri hizmetleri iletişim formu ve kanalları.' })

const toast = useToast()
const topics = [
  { value: 'siparis', label: 'Sipariş ve teslimat' },
  { value: 'iade', label: 'İade ve değişim' },
  { value: 'servis', label: 'Teknik servis' },
  { value: 'diger', label: 'Diğer' },
]
const { values, errors, touch, validate, reset } = useFormValidation(
  { name: '', email: '', topic: '', message: '' },
  {
    name: [rules.required('Adınızı girin.')],
    email: [rules.required('E-posta adresinizi girin.'), rules.email()],
    topic: [rules.required('Bir konu seçin.')],
    message: [rules.required('Mesajınızı yazın.'), rules.minLength(20, 'Mesajınız en az 20 karakter olmalıdır.'), rules.maxLength(1000)],
  },
)
const sending = ref(false)
const sent = ref(false)

async function submit(): Promise<void> {
  if (!validate()) return
  sending.value = true
  await new Promise((r) => setTimeout(r, 800)) // gönderim simülasyonu
  sending.value = false
  sent.value = true
  toast.success('Mesajınız alındı. En kısa sürede dönüş yapacağız.')
  reset()
}
</script>

<template>
  <StaticPage title="Bizimle iletişime geçin" lead="Siparişiniz, makineniz veya kampanyalar hakkında sorularınız için bize ulaşın." :crumbs="[{ label: 'Destek', to: '/support' }, { label: 'İletişim' }]">
    <h2>İletişim formu</h2>
    <p v-if="sent" class="contact__sent" role="status">Teşekkürler! Mesajınız alındı.</p>
    <form class="contact__form" novalidate @submit.prevent="submit">
      <div class="contact__two">
        <FormField label="Ad soyad" :error="errors.name" required>
          <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.name" autocomplete="name" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('name')" /></template>
        </FormField>
        <FormField label="E-posta adresi" :error="errors.email" required>
          <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.email" type="email" autocomplete="email" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('email')" /></template>
        </FormField>
      </div>
      <FormField label="Konu" :error="errors.topic" required>
        <template #default="{ id, invalid, describedBy }"><BaseSelect :id="id" v-model="values.topic" :options="topics" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('topic')" /></template>
      </FormField>
      <FormField label="Mesajınız" :error="errors.message" required>
        <template #default="{ id, invalid, describedBy }"><textarea :id="id" v-model="values.message" rows="6" class="contact__textarea" maxlength="1000" :aria-invalid="invalid || undefined" :aria-describedby="describedBy" @blur="touch('message')" /></template>
      </FormField>
      <BaseButton type="submit" :loading="sending" class="contact__btn">Gönder</BaseButton>
    </form>
    <h2>Diğer kanallar</h2>
    <ul>
      <li>Telefon: 0000 000 00 00 — hafta içi 09:00–18:00</li>
      <li>E-posta: destek@dysnklon.example</li>
      <li>Mağazalarımız: İstanbul, Ankara ve İzmir'de deneyim mağazaları</li>
    </ul>
  </StaticPage>
</template>

<style scoped>
.contact__form { display: grid; gap: 20px; margin-bottom: 24px; }
.contact__two { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.contact__textarea { width: 100%; padding: 12px 14px; border: 1px solid var(--c-border-strong); font: inherit; resize: vertical; }
.contact__btn { justify-self: start; }
.contact__sent { padding: 14px; background: #e6f4ea; color: var(--c-success); }
@media (max-width: 599px) {
  .contact__two { grid-template-columns: 1fr; }
}
</style>
