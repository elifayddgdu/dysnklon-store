<script setup lang="ts">
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { computed, ref, watch } from 'vue'
import type { AddressInput } from '~/types'
import { cityOptions, districtsOf } from '~/utils/turkey'

const props = withDefaults(defineProps<{ initial?: Partial<AddressInput>; submitLabel?: string; showTitle?: boolean; showDefault?: boolean; loading?: boolean }>(), {
  initial: () => ({}),
  submitLabel: 'Adresi kaydet',
  showTitle: true,
  showDefault: true,
  loading: false,
})
const emit = defineEmits<{ submit: [value: AddressInput]; cancel: [] }>()

const blank: AddressInput = { title: 'Ev', firstName: '', lastName: '', phone: '', city: '', district: '', neighbourhood: '', street: '', building: '', postalCode: '', isDefault: false }
const { values, errors, touch, validate, reset } = useFormValidation<AddressInput>(
  { ...blank, ...props.initial },
  {
    title: [rules.required('Adres başlığı girin (ör. Ev, İş).'), rules.maxLength(40)],
    firstName: [rules.required('Adınızı girin.'), rules.maxLength(40)],
    lastName: [rules.required('Soyadınızı girin.'), rules.maxLength(40)],
    phone: [rules.required('Telefon numaranızı girin.'), rules.phoneTR()],
    city: [rules.required('İl seçin.')],
    district: [rules.required('İlçe seçin.')],
    neighbourhood: [rules.required('Mahalle girin.'), rules.maxLength(80)],
    street: [rules.required('Sokak, bina ve daire bilgisini girin.'), rules.maxLength(160)],
    postalCode: [rules.required('Posta kodunu girin.'), rules.postalCode()],
  },
)
watch(() => props.initial, (v) => reset({ ...blank, ...v }), { deep: true })

const districtOptions = computed(() => (values.city ? districtsOf(values.city).map((d) => ({ value: d, label: d })) : []))
watch(() => values.city, (c, prev) => {
  if (prev && c !== prev) values.district = ''
})
const phoneDigits = ref(props.initial.phone?.replace(/\D/g, '').replace(/^90/, '').replace(/^5/, '') ?? '')
watch(phoneDigits, (d) => {
  values.phone = d ? `5${d.replace(/\D/g, '').slice(0, 9)}` : ''
})

function submit(): void {
  if (!validate()) return
  emit('submit', { ...values, building: values.building?.trim() || '', postalCode: values.postalCode.trim() })
}
</script>

<template>
  <form class="address-form" novalidate @submit.prevent="submit">
    <div class="address-form__grid">
      <FormField v-if="showTitle" label="Adres başlığı" :error="errors.title" required class="address-form__full">
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.title" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('title')" /></template>
      </FormField>
      <FormField label="Adı" :error="errors.firstName" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.firstName" autocomplete="given-name" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('firstName')" /></template>
      </FormField>
      <FormField label="Soyadı" :error="errors.lastName" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.lastName" autocomplete="family-name" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('lastName')" /></template>
      </FormField>
      <FormField label="Cep telefonu numarası" :error="errors.phone" required hint="5 ile başlayan 10 haneli numaranızı girin." class="address-form__full">
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="phoneDigits" type="tel" prefix="+90 5" inputmode="numeric" maxlength="9" autocomplete="tel-national" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('phone')" /></template>
      </FormField>
      <FormField label="Mahalle" :error="errors.neighbourhood" required class="address-form__full">
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.neighbourhood" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('neighbourhood')" /></template>
      </FormField>
      <FormField label="Sokak adı, bina numarası, kat numarası, daire" :error="errors.street" required class="address-form__full">
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.street" autocomplete="address-line1" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('street')" /></template>
      </FormField>
      <FormField label="İl" :error="errors.city" required>
        <template #default="{ id, invalid, describedBy }"><BaseSelect :id="id" v-model="values.city" :options="cityOptions" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('city')" /></template>
      </FormField>
      <FormField label="İlçe" :error="errors.district" required>
        <template #default="{ id, invalid, describedBy }"><BaseSelect :id="id" v-model="values.district" :options="districtOptions" :disabled="!values.city" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('district')" /></template>
      </FormField>
      <FormField label="Site veya bina adı">
        <template #default="{ id }"><BaseInput :id="id" v-model="values.building" /></template>
      </FormField>
      <FormField label="Posta kodu" :error="errors.postalCode" required>
        <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.postalCode" inputmode="numeric" maxlength="5" autocomplete="postal-code" :invalid="invalid" :aria-describedby="describedBy" @blur="touch('postalCode')" /></template>
      </FormField>
    </div>
    <p class="address-form__country"><strong>Ülke:</strong> Türkiye</p>
    <BaseCheckbox v-if="showDefault" v-model="values.isDefault" label="Varsayılan adresim olarak kaydet" />
    <div class="address-form__actions">
      <slot name="actions">
        <BaseButton variant="secondary" size="sm" @click="emit('cancel')">Vazgeç</BaseButton>
      </slot>
      <BaseButton type="submit" size="sm" :loading="loading">{{ submitLabel }}</BaseButton>
    </div>
  </form>
</template>

<style scoped>
.address-form { display: grid; gap: 24px; }
.address-form__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 24px; }
.address-form__full { grid-column: 1 / -1; }
.address-form__country { font-size: var(--fs-small); }
.address-form__actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 12px; }
@media (max-width: 599px) {
  .address-form__grid { grid-template-columns: 1fr; }
}
</style>
