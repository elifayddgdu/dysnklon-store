<script setup lang="ts">
import { computed } from 'vue'
import { categoryFaq } from '~/utils/categoryFaq'

const props = defineProps<{ slug: string }>()
const items = computed(() => categoryFaq[props.slug] ?? [])
</script>

<template>
  <section v-if="items.length" class="container cfaq" aria-labelledby="cfaq-t">
    <h2 id="cfaq-t" class="cfaq__title">Sıkça sorulan sorular</h2>
    <div class="cfaq__list">
      <AccordionItem v-for="f in items" :key="`${slug}-${f.q}`" :title="f.q">
        <p>{{ f.a }}</p>
      </AccordionItem>
    </div>
  </section>
</template>

<style scoped>
.cfaq { padding-block: 48px 64px; }
.cfaq__title { margin-bottom: 28px; font-size: var(--fs-h2); font-weight: var(--fw-light); }
.cfaq__list { max-width: 800px; }
</style>
