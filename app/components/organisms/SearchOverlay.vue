<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useScrollLock } from '~/composables/useScrollLock'
import { useFocusTrap } from '~/composables/useFocusTrap'
import { useDebounce } from '~/composables/useDebounce'
import { useApi } from '~/composables/useApi'
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { SearchSuggestionsResponse } from '~/types'
import { formatPrice } from '~/utils/format'

const ui = useUiStore()
const { isSearchOpen } = storeToRefs(ui)
const api = useApi()
const router = useRouter()

const panel = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)
const term = ref('')
const debounced = useDebounce(term, 300)
const data = ref<SearchSuggestionsResponse | null>(null)
const loading = ref(false)
const failed = ref(false)
const active = ref(-1)

useScrollLock(isSearchOpen)
useFocusTrap(panel, isSearchOpen, { onEscape: close, initialFocus: input })

async function fetchSuggestions(q: string): Promise<void> {
  loading.value = true
  failed.value = false
  try {
    data.value = await api.get<SearchSuggestionsResponse>('/search/suggestions', { q })
  } catch {
    failed.value = true
  } finally {
    loading.value = false
    active.value = -1
  }
}

watch(isSearchOpen, (open) => {
  if (open && !data.value) void fetchSuggestions('')
  if (!open) term.value = ''
})
watch(debounced, (q) => {
  if (isSearchOpen.value) void fetchSuggestions(q.trim())
})

const suggestions = computed(() => (term.value.trim().length >= 2 ? (data.value?.suggestions ?? []) : []))
const showEmpty = computed(() => term.value.trim().length >= 2 && !loading.value && !failed.value && suggestions.value.length === 0 && debounced.value === term.value)

function close(): void {
  ui.closePanel()
}

function submit(): void {
  const q = term.value.trim()
  if (active.value >= 0 && suggestions.value[active.value]) {
    go(suggestions.value[active.value]!.href)
    return
  }
  if (!q) return
  go(`/search?q=${encodeURIComponent(q)}`)
}

function go(href: string): void {
  close()
  void router.push(href)
}

function move(delta: number): void {
  const n = suggestions.value.length
  if (!n) return
  active.value = (active.value + delta + n) % n
}
</script>

<template>
  <Teleport to="body">
    <Transition name="search">
      <div v-if="isSearchOpen" ref="panel" class="search" role="dialog" aria-modal="true" aria-label="Web sitesinde ara">
        <div class="container">
          <div class="search__top">
            <NuxtLink to="/" class="search__logo" aria-label="DYSNKLON ana sayfa" @click="close"><BaseLogo :height="26" /></NuxtLink>
            <button type="button" class="search__close" aria-label="Aramayı kapat" @click="close"><BaseIcon name="close" :size="34" :stroke-width="1.2" /></button>
          </div>
          <form class="search__form" role="search" @submit.prevent="submit">
            <label for="search-input" class="visually-hidden">Ara</label>
            <input
              id="search-input"
              ref="input"
              v-model="term"
              class="search__input"
              type="search"
              placeholder="dysnklon.com.tr"
              autocomplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-controls="search-suggestions"
              :aria-expanded="suggestions.length > 0"
              :aria-activedescendant="active >= 0 ? `sug-${active}` : undefined"
              @keydown.down.prevent="move(1)"
              @keydown.up.prevent="move(-1)"
            >
            <button v-if="term" type="button" class="search__clear" aria-label="Temizle" @click="term = ''; input?.focus()">
              <BaseIcon name="clear-circle" :size="32" :stroke-width="1.2" />
            </button>
            <button type="submit" class="search__submit" aria-label="Ara"><BaseIcon name="search" :size="56" :stroke-width="1.3" /></button>
          </form>

          <div class="search__results">
            <p v-if="loading && term.length >= 2" class="search__status" role="status"><BaseSpinner size="sm" /> Aranıyor…</p>
            <p v-else-if="failed" class="search__status" role="alert">Öneriler yüklenemedi. Enter'a basarak arama yapabilirsiniz.</p>
            <p v-else-if="showEmpty" class="search__status" role="status">"{{ term }}" için öneri bulunamadı. Enter ile tüm sonuçları görebilirsiniz.</p>

            <ul v-if="suggestions.length" id="search-suggestions" class="search__sugs" role="listbox" aria-label="Arama önerileri">
              <li
                v-for="(s, i) in suggestions"
                :id="`sug-${i}`"
                :key="s.href"
                role="option"
                :aria-selected="i === active"
                class="search__sug"
                :class="{ 'is-active': i === active }"
              >
                <a :href="s.href" class="search__sug-link" @click.prevent="go(s.href)">
                  <span v-if="s.image" class="search__sug-img"><BaseImage :src="s.image.src" alt="" ratio="1 / 1" fit="contain" /></span>
                  <span v-else class="search__sug-img search__sug-img--cat"><BaseIcon name="search" :size="20" /></span>
                  <span class="search__sug-label">{{ s.label }}<small v-if="s.type === 'category'"> — Kategori</small></span>
                  <span v-if="s.price" class="search__sug-price">{{ formatPrice(s.price) }}</span>
                </a>
              </li>
            </ul>

            <template v-if="!suggestions.length && data?.popular.length">
              <h2 class="search__heading">En Çok Arananlar</h2>
              <ul class="search__popular">
                <li v-for="p in data.popular" :key="p.href"><a :href="p.href" @click.prevent="go(p.href)">{{ p.label }}</a></li>
              </ul>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.search {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  overflow-y: auto;
  background: var(--c-black);
  color: var(--c-white);
  padding-bottom: 64px;
}
.search__top { display: flex; align-items: center; justify-content: space-between; height: 120px; }
.search__logo { color: var(--c-white); }
.search__close { display: grid; place-items: center; width: 56px; height: 56px; padding: 0; border: 0; background: none; color: var(--c-white); }
.search__form { display: flex; align-items: center; gap: 24px; margin-top: 72px; }
.search__input {
  flex: 1;
  min-width: 0;
  height: 92px;
  padding: 0;
  border: 0;
  border-bottom: 1px solid var(--c-white);
  border-radius: 0;
  background: transparent;
  color: var(--c-white);
  font-size: clamp(2rem, 1.2rem + 3vw, 3.75rem);
  font-weight: var(--fw-light);
  outline: none;
  caret-color: var(--c-white);
}
.search__input::placeholder { color: #8a8a8a; }
.search__input::-webkit-search-cancel-button { display: none; }
.search__clear { margin-left: -70px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; background: none; color: #b3b3b3; }
.search__submit { display: grid; place-items: center; width: 72px; height: 72px; padding: 0; border: 0; background: none; color: var(--c-white); }
.search__results { max-width: 934px; margin-top: 28px; }
.search__status { display: flex; align-items: center; gap: 10px; color: #b3b3b3; }
.search__heading { margin-bottom: 20px; font-size: 1.125rem; font-weight: var(--fw-regular); color: #b3b3b3; }
.search__popular { display: grid; gap: 22px; list-style: none; }
.search__popular a { color: var(--c-white); font-size: 1.125rem; text-underline-offset: 4px; }
.search__sugs { display: grid; gap: 2px; list-style: none; }
.search__sug-link { display: flex; align-items: center; gap: 16px; padding: 10px 12px; color: var(--c-white); text-decoration: none; }
.search__sug.is-active .search__sug-link,
.search__sug-link:hover { background: var(--c-mega); }
.search__sug-img { width: 52px; flex-shrink: 0; background: #f3f3f3; }
.search__sug-img--cat { display: grid; place-items: center; height: 52px; background: var(--c-mega); }
.search__sug-label { flex: 1; font-size: 1.0625rem; }
.search__sug-label small { color: #b3b3b3; font-size: var(--fs-small); }
.search__sug-price { color: #d0d0d0; white-space: nowrap; }
.search-enter-active, .search-leave-active { transition: opacity var(--dur) var(--ease); }
.search-enter-from, .search-leave-to { opacity: 0; }
/* Masaüstü: referanstaki gibi üst yardımcı şerit görünür kalır, katman onun altından açılır. */
@media (min-width: 1024px) {
  .search { top: var(--header-util-h); }
  .search__logo { visibility: hidden; }
  .search__top { max-width: 1200px; height: 162px; }
  .search__form { max-width: 1034px; gap: 12px; margin-top: 80px; }
  .search__input { font-size: 4.25rem; }
  .search__submit { width: 56px; }
  .search__results { margin-top: 26px; }
  .search__heading { margin-bottom: 14px; font-size: 1.0625rem; }
  .search__popular { gap: 26px; }
  .search__popular a { font-size: 1.0625rem; }
}
@media (max-width: 767px) {
  .search__top { height: 64px; }
  .search__form { margin-top: 32px; gap: 8px; }
  .search__input { height: 64px; }
  .search__submit { width: 48px; height: 48px; }
  .search__submit :deep(svg) { width: 36px; height: 36px; }
  .search__clear { margin-left: -50px; }
}
</style>
