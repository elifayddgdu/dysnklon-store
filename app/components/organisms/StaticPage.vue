<script setup lang="ts">
import type { ImageAsset } from '~/types'

/** Statik içerik sayfaları için ortak düzen: siyah kahraman + daraltılmış metin kabı */
withDefaults(defineProps<{ title: string; lead?: string; image?: ImageAsset; crumbs?: { label: string; to?: string }[] }>(), {
  lead: undefined,
  image: () => ({ src: '/images/banners/hero-faq.svg', alt: '' }),
  crumbs: () => [],
})
</script>

<template>
  <div class="static">
    <section class="static__hero">
      <img :src="image.src" :alt="image.alt" class="static__img">
      <div class="container static__inner">
        <h1 class="static__title">{{ title }}</h1>
        <p v-if="lead" class="static__lead">{{ lead }}</p>
      </div>
    </section>
    <Breadcrumb v-if="crumbs.length" :items="crumbs" />
    <slot name="wide" />
    <div class="container container--narrow static__body"><slot /></div>
    <UspStrip />
    <ContactBand />
  </div>
</template>

<style scoped>
.static__hero { position: relative; min-height: 360px; overflow: hidden; background: var(--c-black); color: var(--c-white); }
.static__img { position: absolute; inset: 0 0 0 30%; width: 70%; height: 100%; object-fit: cover; }
.static__inner { position: relative; display: grid; align-content: start; gap: 16px; padding-block: 64px; }
.static__title { font-size: var(--fs-h1); color: var(--c-white); }
.static__lead { max-width: 520px; font-size: 1.125rem; line-height: 1.6; }
.static__body { padding-block: 48px 64px; line-height: 1.75; }
.static__body :deep(h2) { margin: 40px 0 16px; font-size: var(--fs-h2); }
.static__body :deep(h3) { margin: 28px 0 10px; font-size: 1.25rem; font-weight: var(--fw-regular); }
.static__body :deep(p), .static__body :deep(ul) { margin-bottom: 14px; }
.static__body :deep(ul) { padding-left: 20px; }
@media (max-width: 767px) {
  .static__img { inset: 0; width: 100%; opacity: 0.45; }
}
</style>
