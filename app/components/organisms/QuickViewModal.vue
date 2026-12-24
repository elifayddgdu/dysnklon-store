<script setup lang="ts">
import { useUiStore } from '~/stores/ui'
import { useApi, errorMessage } from '~/composables/useApi'
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { Product } from '~/types'

const ui = useUiStore()
const { quickViewProductId } = storeToRefs(ui)
const api = useApi()
const product = ref<Product | null>(null)
const error = ref<string | null>(null)
const loading = ref(false)

watch(quickViewProductId, async (id) => {
  if (!id) return
  loading.value = true
  error.value = null
  product.value = null
  try {
    product.value = await api.get<Product>(`/products/${id}`)
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <AppModal :open="quickViewProductId !== null" title="Hızlı bakış" size="lg" @close="ui.closeQuickView()">
    <StateView v-if="loading" state="loading" />
    <StateView v-else-if="error" state="error" :message="error" @retry="ui.openQuickView(quickViewProductId ?? '')" />
    <div v-else-if="product" class="qv">
      <BaseImage :src="product.images[0]?.src ?? ''" :alt="product.images[0]?.alt ?? ''" ratio="1 / 1" fit="contain" background="soft" />
      <div class="qv__info">
        <ProductBuyBox :product="product" @added="ui.closeQuickView()" />
        <BaseButton variant="link" :to="`/product/${product.id}`" @click="ui.closeQuickView()">Tüm ürün detaylarını görün</BaseButton>
      </div>
    </div>
  </AppModal>
</template>

<style scoped>
.qv { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 32px; }
.qv__info { display: grid; gap: 16px; align-content: start; }
.qv__info :deep(.buybox__name) { font-size: 1.5rem; }
@media (max-width: 767px) {
  .qv { grid-template-columns: 1fr; }
}
</style>
