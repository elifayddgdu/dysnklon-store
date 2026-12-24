<script setup lang="ts">
import type { Banner } from '~/types'

withDefaults(defineProps<{ banner: Banner; headingLevel?: 1 | 2; eager?: boolean; size?: 'home' | 'category' }>(), { headingLevel: 1, eager: true, size: 'home' })
</script>

<template>
  <section class="hero" :class="[`hero--${banner.theme}`, `hero--${size}`]">
    <div class="hero__media">
      <img :src="banner.image.src" :alt="banner.image.alt" class="hero__img" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : undefined">
    </div>
    <div class="container hero__inner">
      <div class="hero__copy">
        <component :is="`h${headingLevel}`" class="hero__title">
          {{ banner.title }}<template v-if="banner.titleEmphasis"><br><strong>{{ banner.titleEmphasis }}</strong></template>
        </component>
        <p v-if="banner.body" class="hero__body">{{ banner.body }}</p>
        <ul v-if="banner.bullets?.length" class="hero__bullets">
          <li v-for="b in banner.bullets" :key="b">+ {{ b }}</li>
        </ul>
        <BaseButton :to="banner.ctaHref" class="hero__cta">{{ banner.ctaLabel }}</BaseButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; overflow: hidden; background: var(--c-black); color: var(--c-white); }
.hero--home { min-height: max(520px, 39.1vw); }
.hero--home .hero__copy { padding-block: 12px 0; }
.hero--home .hero__title { font-size: 1.9rem; line-height: 1.3; }
.hero--home .hero__title strong { font-weight: var(--fw-light); }
.hero--home .hero__bullets { margin-top: 16px; }
.hero--home .hero__cta { margin-top: 27px; min-height: 66px; font-size: 1.1875rem; }
.hero--category { min-height: 480px; }
.hero__media { position: absolute; inset: 0 0 0 44.5%; }
.hero__img { width: 100%; height: 100%; object-fit: cover; object-position: right center; }
.hero__inner { position: relative; display: flex; align-items: center; min-height: inherit; }
.hero__copy { max-width: 520px; padding-block: 96px 48px; }
.hero__title { font-size: var(--fs-display); font-weight: var(--fw-light); line-height: 1.22; color: var(--c-white); }
.hero__title strong { font-weight: var(--fw-semibold); }
.hero__body { margin-top: 16px; font-size: 1.125rem; line-height: 1.6; }
.hero__bullets { display: grid; gap: 0; margin-top: 22px; list-style: none; font-size: 1.125rem; line-height: 1.55; }
.hero__cta { margin-top: 34px; min-width: 105px; }
@media (max-width: 767px) {
  .hero--home, .hero--category { min-height: 0; }
  .hero--home .hero__copy { padding-block: 48px 40px; }
  .hero__media { position: relative; inset: auto; order: 2; aspect-ratio: 1 / 1; }
  .hero { display: flex; flex-direction: column; }
  .hero__copy { max-width: none; padding-block: 48px 40px; }
  .hero__cta { display: flex; width: 100%; }
}
</style>
