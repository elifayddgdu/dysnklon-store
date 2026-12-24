<script setup lang="ts">
import type { Review } from '~/types'
import { formatDate } from '~/utils/format'

defineProps<{ review: Review }>()
</script>

<template>
  <article class="review-card">
    <h3 class="review-card__title">{{ review.title }}</h3>
    <p class="review-card__meta">
      <span>{{ review.userName }}</span>
      <template v-if="review.verifiedPurchase">
        <span aria-hidden="true"> | </span>
        <BaseTag tone="success"><BaseIcon name="user-check" :size="16" />Kullanıcı bu ürünü satın aldı</BaseTag>
      </template>
    </p>
    <p class="review-card__date">
      {{ formatDate(review.createdAt) }} tarihinde yorum yapıldı<template v-if="review.city"> | {{ review.city }}</template>
    </p>
    <BaseRating :value="review.rating" :size="18" :show-value="false" />
    <p class="review-card__body">{{ review.body }}</p>
  </article>
</template>

<style scoped>
.review-card { display: grid; gap: 10px; align-content: start; padding: 24px; background: var(--c-white); border: 1px solid var(--c-border); height: 100%; }
.review-card__title { font-size: 1.25rem; font-weight: var(--fw-regular); }
.review-card__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; font-size: var(--fs-small); }
.review-card__date { font-size: var(--fs-xs); color: var(--c-text-muted); }
.review-card__body { font-size: var(--fs-body); line-height: 1.6; }
</style>
