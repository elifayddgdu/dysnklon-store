<script setup lang="ts">
import type { FaqGroup } from '~/types/ui'

defineProps<{ groups: FaqGroup[] }>()
</script>

<template>
  <div class="faq">
    <nav class="faq__nav container" aria-label="Kategorileri göz at">
      <ul>
        <li v-for="g in groups" :key="g.id"><a :href="`#${g.id}`" class="faq__chip">{{ g.label }}</a></li>
      </ul>
    </nav>
    <div class="container faq__body">
      <section v-for="g in groups" :id="g.id" :key="g.id" class="faq__group" :aria-labelledby="`${g.id}-t`">
        <h2 :id="`${g.id}-t`" class="faq__title">{{ g.title }}</h2>
        <AccordionItem v-for="item in g.items" :key="item.q" :title="item.q">
          <p class="faq__answer">{{ item.a }}</p>
        </AccordionItem>
      </section>
      <p class="faq__top"><a href="#maincontent">Sayfa başına dön</a></p>
    </div>
  </div>
</template>

<style scoped>
.faq__nav ul { display: flex; flex-wrap: wrap; gap: 15px; padding-block: 24px; list-style: none; }
.faq__chip { display: inline-flex; align-items: center; min-height: 40px; padding: 0 12px; border: 1px solid var(--c-text-muted); color: var(--c-text-muted); font-size: var(--fs-small); text-decoration: none; }
.faq__chip:hover { border-color: var(--c-text-strong); color: var(--c-text-strong); }
.faq__body { max-width: 1080px; }
.faq__group { padding-block: 28px; scroll-margin-top: 24px; }
.faq__title { margin-bottom: 20px; font-size: 1.375rem; font-weight: var(--fw-light); }
.faq__answer { line-height: 1.7; color: var(--c-text); }
.faq__top { padding-block: 24px 48px; }
</style>
