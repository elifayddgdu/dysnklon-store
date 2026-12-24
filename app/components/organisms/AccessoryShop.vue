<script setup lang="ts">
import { useApi } from '~/composables/useApi'
import { computed } from 'vue'
import type { CategoryDetail } from '~/types'
import { accessoryFaq, accessoryTabs } from '~/utils/accessories'

const route = useRoute()
const api = useApi()
const { data } = await useAsyncData('accessory-shop', () => api.get<CategoryDetail>('/categories/supurge-aksesuarlari'))
const activeTag = computed(() => String(route.query.tags ?? '').split(',').find((t) => t.startsWith('tur:')) ?? '')

useSeoMeta({ title: 'Süpürge aksesuarları', description: 'DYSNKLON süpürgeler için başlıklar, aksesuar setleri, bataryalar ve yedek parçalar.' })
</script>

<template>
  <div class="ashop">
    <header class="container ashop__head">
      <h1 class="ashop__title">Süpürge aksesuarları</h1>
      <nav aria-label="Aksesuar türleri">
        <ul class="ashop__tabs">
          <li v-for="t in accessoryTabs" :key="t.label">
            <NuxtLink
              :to="{ path: route.path, query: t.tag ? { tags: t.tag } : {} }"
              class="ashop__tab"
              :class="{ 'is-active': activeTag === t.tag }"
            >{{ t.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </header>
    <ProductListing
      list-key="accessory-shop"
      :base="{ subcategory: 'supurge-aksesuarlari' }"
      :filter-groups="data?.category.filterGroups ?? []"
      card="accessory"
    />
    <section class="container ashop__faq" aria-labelledby="ashop-faq">
      <h2 id="ashop-faq" class="ashop__faq-title">Sıkça sorulan sorular</h2>
      <AccordionItem v-for="f in accessoryFaq" :key="f.q" :title="f.q">
        <p class="ashop__answer">{{ f.a }}</p>
      </AccordionItem>
    </section>
    <UspStrip />
    <ContactBand />
  </div>
</template>

<style scoped>
.ashop__head { padding-block: 48px 28px; }
.ashop__title { font-size: var(--fs-h1); font-weight: var(--fw-light); }
.ashop__tabs { display: flex; flex-wrap: wrap; gap: 12px 40px; margin-top: 28px; list-style: none; }
.ashop__tab { color: var(--c-text-strong); text-underline-offset: 6px; text-decoration: none; }
.ashop__tab:hover, .ashop__tab.is-active { text-decoration: underline; }
.ashop__faq { padding-block: 48px 64px; }
.ashop__faq-title { margin-bottom: 28px; font-size: var(--fs-h2); font-weight: var(--fw-light); }
.ashop__faq > :deep(.accordion) { max-width: 800px; }
.ashop__answer { line-height: 1.7; color: var(--c-text); }
</style>
