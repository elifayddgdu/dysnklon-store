<script setup lang="ts">
import { useFavoritesStore } from '~/stores/favorites'
import { useCatalogStore } from '~/stores/catalog'
import { errorMessage } from '~/composables/useApi'
import { ref, watch } from 'vue'
import type { Product } from '~/types'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Favorilerim', robots: 'noindex' })

const favorites = useFavoritesStore()
const catalog = useCatalogStore()
const products = ref<Product[]>([])
const state = ref<'loading' | 'ready' | 'error'>('loading')
const message = ref('')

async function load(): Promise<void> {
  state.value = 'loading'
  try {
    if (!favorites.loaded) await favorites.load()
    products.value = await catalog.getMany(favorites.items.map((i) => i.productId))
    state.value = 'ready'
  } catch (e) {
    message.value = errorMessage(e)
    state.value = 'error'
  }
}
watch(() => favorites.items.length, (n, prev) => {
  if (prev !== undefined && n < prev) products.value = products.value.filter((p) => favorites.has(p.id))
})
onMounted(load)
</script>

<template>
  <div class="fav-page">
    <h1 class="fav-page__title">Favorilerim</h1>
    <StateView v-if="state === 'loading'" state="loading" />
    <StateView v-else-if="state === 'error'" state="error" :message="message" @retry="load" />
    <StateView v-else-if="!products.length" state="empty" icon="heart" title="Favori ürününüz yok" message="Ürün kartlarındaki kalp simgesiyle beğendiğiniz ürünleri buraya ekleyebilirsiniz.">
      <BaseButton to="/products">Ürünleri keşfet</BaseButton>
    </StateView>
    <ProductCardGrid v-else :products="products" :columns="3" />
  </div>
</template>

<style scoped>
.fav-page { display: grid; gap: 24px; }
.fav-page__title { font-size: var(--fs-h1); }
</style>
