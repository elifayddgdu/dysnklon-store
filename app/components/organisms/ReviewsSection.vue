<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useFormValidation, rules } from '~/composables/useFormValidation'
import { useBackend } from '~/composables/useBackend'
import { useAuthStore } from '~/stores/auth'
import { useAuth } from '~/composables/useAuth'
import { computed, onMounted, ref } from 'vue'
import type { Product, Review } from '~/types'

const props = defineProps<{ product: Product; seedReviews: Review[] }>()
const auth = useAuthStore()
const { requireLogin } = useAuth()
const toast = useToast()

const userReviews = ref<Review[]>([])
const loadingUser = ref(false)
const page = ref(0)
const perPage = 3
const formOpen = ref(false)
const submitting = ref(false)

const all = computed(() => [...userReviews.value, ...props.seedReviews])
const totalPages = computed(() => Math.max(1, Math.ceil(all.value.length / perPage)))
const visible = computed(() => all.value.slice(page.value * perPage, page.value * perPage + perPage))
const recommendRate = computed(() => {
  const n = all.value.length
  return n ? Math.round((all.value.filter((r) => r.rating >= 4).length / n) * 100) : 0
})

const { values, errors, validate, reset, touch } = useFormValidation(
  { title: '', body: '', rating: 5, city: '' },
  { title: [rules.required('Bir başlık yazın.'), rules.maxLength(80)], body: [rules.required('Yorumunuzu yazın.'), rules.minLength(10), rules.maxLength(1000)] },
)

onMounted(async () => {
  loadingUser.value = true
  try {
    userReviews.value = await useBackend().data.listReviews(props.product.id)
  } catch {
    userReviews.value = []
  } finally {
    loadingUser.value = false
  }
})

function openForm(): void {
  void requireLogin('Değerlendirme yazmak için giriş yapın.', () => {
    formOpen.value = true
  })
}

async function submit(): Promise<void> {
  if (!validate() || !auth.user) return
  submitting.value = true
  try {
    const saved = await useBackend().data.createReview({
      productId: props.product.id,
      userId: auth.user.uid,
      userName: auth.displayName || 'Kullanıcı',
      title: values.title.trim(),
      body: values.body.trim(),
      rating: Math.min(5, Math.max(1, Math.round(values.rating))) as Review['rating'],
      ...(values.city.trim() ? { city: values.city.trim() } : {}),
      verifiedPurchase: false,
      createdAt: new Date().toISOString(),
    })
    userReviews.value = [saved, ...userReviews.value]
    page.value = 0
    formOpen.value = false
    reset()
    toast.success('Değerlendirmeniz yayınlandı. Teşekkürler!')
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Değerlendirme gönderilemedi.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section id="yorumlar" class="reviews" aria-labelledby="reviews-title">
    <div class="container">
      <div class="reviews__head">
        <div>
          <p class="reviews__eyebrow">Müşteri değerlendirmeleri</p>
          <h2 id="reviews-title" class="reviews__title">{{ product.name }}</h2>
        </div>
        <div class="reviews__summary">
          <p class="reviews__score"><strong>{{ product.rating.toFixed(1) }}</strong> /5</p>
          <BaseRating :value="product.rating" :count="product.reviewCount" :show-value="false" />
          <p class="reviews__rec">Değerlendirenlerin %{{ recommendRate }}'i bu ürünü tavsiye ediyor</p>
          <BaseButton variant="outline" size="sm" @click="openForm">Değerlendirme yaz</BaseButton>
        </div>
      </div>

      <form v-if="formOpen" class="reviews__form" novalidate @submit.prevent="submit">
        <fieldset class="reviews__stars">
          <legend>Puanınız</legend>
          <label v-for="n in 5" :key="n" class="reviews__star">
            <input v-model.number="values.rating" type="radio" name="rating" :value="n" class="visually-hidden">
            <BaseIcon name="star" :size="28" :class="{ 'is-on': n <= values.rating }" />
            <span class="visually-hidden">{{ n }} yıldız</span>
          </label>
        </fieldset>
        <FormField label="Başlık" :error="errors.title" required>
          <template #default="{ id, invalid, describedBy }"><BaseInput :id="id" v-model="values.title" :invalid="invalid" :aria-describedby="describedBy" maxlength="80" @blur="touch('title')" /></template>
        </FormField>
        <FormField label="Yorumunuz" :error="errors.body" required>
          <template #default="{ id, invalid, describedBy }">
            <textarea :id="id" v-model="values.body" class="reviews__textarea" rows="4" maxlength="1000" :aria-invalid="invalid || undefined" :aria-describedby="describedBy" @blur="touch('body')" />
          </template>
        </FormField>
        <FormField label="Şehir (isteğe bağlı)">
          <template #default="{ id }"><BaseInput :id="id" v-model="values.city" maxlength="40" /></template>
        </FormField>
        <div class="reviews__form-actions">
          <BaseButton variant="secondary" size="sm" @click="formOpen = false">Vazgeç</BaseButton>
          <BaseButton type="submit" size="sm" :loading="submitting">Gönder</BaseButton>
        </div>
      </form>

      <StateView v-if="!all.length && !loadingUser" state="empty" title="Henüz değerlendirme yok" message="Bu ürünü ilk değerlendiren siz olun." icon="chat" />
      <ul v-else class="reviews__list">
        <li v-for="r in visible" :key="r.id"><ReviewCard :review="r" /></li>
      </ul>
      <div v-if="totalPages > 1" class="reviews__pager">
        <button type="button" class="reviews__arrow" :disabled="page === 0" aria-label="Önceki yorumlar" @click="page--"><BaseIcon name="chevron-left" /></button>
        <span aria-live="polite">{{ page + 1 }} / {{ totalPages }}</span>
        <button type="button" class="reviews__arrow" :disabled="page >= totalPages - 1" aria-label="Sonraki yorumlar" @click="page++"><BaseIcon name="chevron-right" /></button>
      </div>
      <p class="reviews__disclaimer">Listede örnek değerlendirmeler de yer alır.</p>
    </div>
  </section>
</template>

<style scoped>
.reviews { padding-block: var(--section-gap); background: var(--c-bg-soft); }
.reviews__head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 32px; }
.reviews__eyebrow { font-size: var(--fs-small); color: var(--c-text-muted); }
.reviews__title { max-width: 620px; margin-top: 8px; font-size: var(--fs-h2); }
.reviews__summary { display: grid; gap: 10px; justify-items: start; }
.reviews__score { font-size: 1.25rem; }
.reviews__score strong { font-size: 2.5rem; font-weight: var(--fw-light); }
.reviews__rec { font-size: var(--fs-small); }
.reviews__form { display: grid; gap: 18px; max-width: 640px; margin-top: 32px; padding: 24px; background: var(--c-white); border: 1px solid var(--c-border); }
.reviews__stars { display: flex; gap: 4px; padding: 0; border: 0; }
.reviews__stars legend { margin-bottom: 8px; font-weight: var(--fw-medium); }
.reviews__star { cursor: pointer; color: var(--c-star-empty); }
.reviews__star .is-on { color: var(--c-star); }
.reviews__star:focus-within { outline: 2px solid var(--c-focus); }
.reviews__textarea { width: 100%; padding: 12px 14px; border: 1px solid var(--c-border-strong); font: inherit; resize: vertical; }
.reviews__form-actions { display: flex; justify-content: flex-end; gap: 12px; }
.reviews__list { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 36px; list-style: none; }
.reviews__pager { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 24px; }
.reviews__arrow { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid var(--c-border-strong); border-radius: 50%; background: var(--c-white); }
.reviews__arrow:disabled { opacity: 0.4; }
.reviews__disclaimer { margin-top: 24px; font-size: var(--fs-xs); color: var(--c-text-muted); }
@media (max-width: 1023px) {
  .reviews__list { grid-template-columns: 1fr; }
}
</style>
