<script setup lang="ts">
import { computed } from 'vue'
import type { Banner } from '~/types'

const props = withDefaults(defineProps<{ banner: Banner; ratio?: string; headingLevel?: 2 | 3 }>(), { ratio: '5 / 4', headingLevel: 3 })
/** Referanstaki gibi "Yeni" öneki kalın, ürün adı normal ağırlıkta gösterilir. */
const titleParts = computed(() => {
  const m = /^(Yeni)\s+(.*)$/.exec(props.banner.title)
  return m ? { lead: m[1], rest: ` ${m[2]}` } : { lead: '', rest: props.banner.title }
})
</script>

<template>
  <article class="promo-card">
    <NuxtLink :to="banner.ctaHref" class="promo-card__media" tabindex="-1" aria-hidden="true">
      <BaseImage :src="banner.image.src" :alt="banner.image.alt" :ratio="ratio" :background="banner.theme === 'dark' ? 'dark' : 'soft'" />
    </NuxtLink>
    <div class="promo-card__body">
      <component :is="`h${headingLevel}`" class="promo-card__title"><strong v-if="titleParts.lead">{{ titleParts.lead }}</strong>{{ titleParts.rest }}</component>
      <p v-if="banner.body" class="promo-card__text">{{ banner.body }}</p>
      <p class="promo-card__cta">
        <NuxtLink :to="banner.ctaHref" class="promo-card__link">{{ banner.ctaLabel }} <span aria-hidden="true">→</span><span class="visually-hidden">: {{ banner.title }}</span></NuxtLink>
      </p>
    </div>
  </article>
</template>

<style scoped>
.promo-card { display: grid; gap: 32px; align-content: start; }
.promo-card__media :deep(img) { transition: transform var(--dur-slow) var(--ease); }
.promo-card__media:hover :deep(img) { transform: scale(1.03); }
.promo-card__title { font-size: 1.125rem; font-weight: var(--fw-regular); line-height: 1.5; color: var(--c-text-strong); }
.promo-card__title strong { font-weight: var(--fw-semibold); }
.promo-card__text { margin-top: 8px; font-size: 0.9375rem; line-height: 1.6; color: var(--c-text); }
.promo-card__cta { margin-top: 22px; }
.promo-card__link { font-size: 0.9375rem; font-weight: var(--fw-semibold); color: var(--c-text-strong); text-decoration: none; }
.promo-card__link:hover { text-decoration: underline; text-underline-offset: 4px; }
</style>
