<script setup lang="ts">
import { useApi, errorMessage } from '~/composables/useApi'
import { computed, ref, watch } from 'vue'
import type { Pagination, SearchResults } from '~/types'

const route = useRoute()
const router = useRouter()
const api = useApi()
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const term = ref(q.value)
watch(q, (v) => (term.value = v))

const { data, status, error, refresh } = await useAsyncData(
  () => `search:${q.value}:${page.value}`,
  async () => {
    if (!q.value) return { products: [], categories: [], pagination: { page: 1, pageSize: 12, total: 0, totalPages: 1 } as Pagination }
    const env = await api.getEnvelope<SearchResults>('/search', { q: q.value, page: page.value, pageSize: 12 })
    return { ...env.data, pagination: env.pagination as Pagination }
  },
  { watch: [q, page] },
)

function submit(): void {
  const t = term.value.trim()
  if (t) void router.push({ path: '/search', query: { q: t } })
}
function setPage(p: number): void {
  void router.push({ path: '/search', query: { q: q.value, page: p > 1 ? String(p) : undefined } })
}

useSeoMeta({ title: () => (q.value ? `'${q.value}' için arama sonuçları` : 'Arama'), robots: 'noindex, follow' })
</script>

<template>
  <div class="search-page container">
    <form class="search-page__form" role="search" @submit.prevent="submit">
      <label for="search-page-input" class="visually-hidden">Ara</label>
      <input id="search-page-input" v-model="term" type="search" class="search-page__input" placeholder="Ürün veya kategori arayın" autocomplete="off">
      <button v-if="term" type="button" class="search-page__clear" aria-label="Temizle" @click="term = ''"><BaseIcon name="clear-circle" :size="24" /></button>
      <button type="submit" class="search-page__submit" aria-label="Ara"><BaseIcon name="search" :size="40" /></button>
    </form>

    <StateView v-if="!q" state="empty" title="Ne aramıştınız?" message="Ürün adı, model veya kategori yazarak arama yapabilirsiniz." />
    <StateView v-else-if="status === 'pending' && !data" state="loading" title="Aranıyor…" />
    <StateView v-else-if="error" state="error" :message="errorMessage(error)" @retry="refresh()" />
    <template v-else-if="data">
      <p class="search-page__count" role="status">{{ data.pagination.total }} sonuç <strong>{{ q }}</strong> ürünlerde yapılan</p>
      <ul v-if="data.categories.length" class="search-page__cats" aria-label="Eşleşen kategoriler">
        <li v-for="c in data.categories" :key="c.slug">
          <NuxtLink :to="c.parentSlug ? `/category/${c.parentSlug}/${c.slug}` : `/category/${c.slug}`" class="search-page__chip">{{ c.name }}</NuxtLink>
        </li>
      </ul>
      <StateView v-if="!data.products.length" state="empty" :title="`'${q}' için sonuç bulunamadı`" message="Yazımı kontrol edin veya daha genel bir kelime deneyin.">
        <BaseButton variant="outline" size="sm" to="/products">Tüm ürünleri incele</BaseButton>
      </StateView>
      <ul v-else class="search-page__list">
        <li v-for="p in data.products" :key="p.id"><ProductRow :product="p" /></li>
      </ul>
      <Pagination class="search-page__pages" :page="data.pagination.page" :total-pages="data.pagination.totalPages" @update:page="setPage" />
    </template>
  </div>
</template>

<style scoped>
.search-page { padding-block: 32px 72px; }
.search-page__form { position: relative; display: flex; align-items: center; gap: 16px; max-width: 980px; }
.search-page__input { flex: 1; min-width: 0; height: 64px; padding: 0 48px 0 0; border: 0; border-bottom: 1px solid var(--c-border-strong); font-size: clamp(1.75rem, 1.4rem + 1.2vw, 2.5rem); font-weight: var(--fw-light); background: none; outline: none; }
.search-page__input:focus { border-bottom-color: var(--c-text-strong); }
.search-page__input::-webkit-search-cancel-button { display: none; }
.search-page__clear { position: absolute; right: 70px; display: grid; padding: 0; border: 0; background: none; color: var(--c-text-muted); }
.search-page__submit { display: grid; padding: 0; border: 0; background: none; }
.search-page__count { margin-top: 32px; padding-bottom: 32px; border-bottom: 1px solid var(--c-border); font-size: var(--fs-small); }
.search-page__cats { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; list-style: none; }
.search-page__chip { display: inline-block; padding: 8px 12px; border: 1px solid var(--c-border-strong); color: var(--c-text-strong); text-decoration: none; font-size: var(--fs-small); }
.search-page__list { max-width: 1060px; list-style: none; }
.search-page__pages { margin-top: 40px; }
</style>
