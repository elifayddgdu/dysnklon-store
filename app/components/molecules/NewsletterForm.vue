<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{ submit: [email: string] }>()
const email = ref('')
const consent = ref(false)
const error = ref<string | null>(null)
const done = ref(false)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function onSubmit(): void {
  if (!EMAIL_RE.test(email.value.trim())) {
    error.value = 'Lütfen geçerli bir e-posta adresi girin.'
    return
  }
  if (!consent.value) {
    error.value = 'Devam etmek için iletişim iznini onaylayın.'
    return
  }
  error.value = null
  emit('submit', email.value.trim())
  done.value = true
}
</script>

<template>
  <form class="newsletter" novalidate @submit.prevent="onSubmit">
    <template v-if="!done">
      <FormField label="E-posta adresi" :error="error" required>
        <template #default="{ id, describedBy, invalid }">
          <BaseInput
            :id="id"
            v-model="email"
            type="email"
            autocomplete="email"
            :invalid="invalid"
            :aria-describedby="describedBy"
          />
        </template>
      </FormField>
      <BaseCheckbox v-model="consent">
        Yeni teknolojilerin ön izlemelerini, etkinlik davetlerini ve teklifleri e-posta ile almak istiyorum.
      </BaseCheckbox>
      <BaseButton type="submit" variant="dark">Kaydol</BaseButton>
    </template>
    <p v-else class="newsletter__done" role="status">Teşekkürler! Kaydınız alındı.</p>
  </form>
</template>

<style scoped>
.newsletter { display: grid; gap: 20px; max-width: 520px; }
.newsletter__done { color: var(--c-success); }
</style>
