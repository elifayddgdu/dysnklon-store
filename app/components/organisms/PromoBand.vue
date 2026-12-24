<script setup lang="ts">
import type { ImageAsset } from '~/types'

withDefaults(defineProps<{ title: string; eyebrow?: string; logo?: string; ctaLabel?: string; ctaHref?: string; image: ImageAsset; reverse?: boolean }>(), {
  eyebrow: undefined,
  logo: undefined,
  ctaLabel: undefined,
  ctaHref: undefined,
  reverse: false,
})
</script>

<template>
  <section class="promo" :class="{ 'promo--reverse': reverse }">
    <div class="promo__copy">
      <p v-if="logo" class="promo__logo">{{ logo }}</p>
      <p v-if="eyebrow" class="promo__eyebrow">{{ eyebrow }}</p>
      <h2 class="promo__title">{{ title }}</h2>
      <slot />
      <BaseButton v-if="ctaLabel && ctaHref" :to="ctaHref" class="promo__cta">{{ ctaLabel }}</BaseButton>
    </div>
    <div class="promo__media"><img :src="image.src" :alt="image.alt" loading="lazy" class="promo__img"></div>
  </section>
</template>

<style scoped>
.promo { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); min-height: 506px; background: var(--c-black); color: var(--c-white); }
.promo--reverse .promo__media { order: -1; }
.promo__copy { display: grid; align-content: center; gap: 20px; padding: 56px max(var(--gutter), calc((100vw - var(--container-max)) / 2)); padding-right: 48px; }
.promo--reverse .promo__copy { padding-left: 48px; padding-right: max(var(--gutter), calc((100vw - var(--container-max)) / 2)); }
.promo__logo { font-size: 1.75rem; font-weight: var(--fw-semibold); line-height: 1; letter-spacing: -0.02em; color: var(--c-white); }
.promo__logo + .promo__title { margin-top: -6px; }
.promo__eyebrow { font-size: var(--fs-small); text-transform: uppercase; letter-spacing: 0.12em; color: var(--c-text-on-dark-muted); }
.promo__title { max-width: 560px; font-size: 2rem; font-weight: var(--fw-light); color: var(--c-white); line-height: 1.25; }
.promo__cta { justify-self: start; }
.promo__media { position: relative; min-height: 320px; overflow: hidden; }
.promo__img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; background: var(--c-black); }
@media (max-width: 767px) {
  .promo { grid-template-columns: 1fr; }
  .promo__copy, .promo--reverse .promo__copy { padding: 40px var(--gutter); }
  .promo--reverse .promo__media { order: 0; }
}
</style>
