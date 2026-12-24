<script setup lang="ts">
import { useCompare } from '~/composables/useCompare'
import { ref, watch } from 'vue'
import { formatPrice } from '~/utils/format'

const { items, set, clear } = useCompare()
const open = ref(false)
watch(items, (list) => {
  if (list.length < 2) open.value = false
})
</script>

<template>
  <aside v-if="items.length" class="compare" aria-label="Ürünleri karşılaştırın">
    <div class="container compare__inner">
      <p role="status">{{ items.length }} ürün seçildi</p>
      <BaseButton size="sm" :disabled="items.length < 2" @click="open = true">Karşılaştır</BaseButton>
      <BaseButton variant="link" @click="clear()">Temizle</BaseButton>
    </div>
    <AppModal :open="open" title="Ürünleri karşılaştırın" size="lg" @close="open = false">
      <ul class="compare__list">
        <li v-for="p in items" :key="p.id">
          <BaseImage :src="p.images[0]?.src ?? ''" :alt="p.name" ratio="1 / 1" fit="contain" />
          <NuxtLink :to="`/product/${p.id}`">{{ p.name }}</NuxtLink>
          <strong>{{ formatPrice(p.price) }}</strong>
          <p>Renk: {{ p.color }}</p>
          <ul class="compare__hl">
            <li v-for="h in p.highlights" :key="h"><BaseRichText :text="h" /></li>
          </ul>
          <BaseButton variant="link" @click="set(p, false)">Kaldır</BaseButton>
        </li>
      </ul>
    </AppModal>
  </aside>
</template>

<style scoped>
.compare { position: sticky; bottom: 0; z-index: var(--z-sticky); border-top: 1px solid var(--c-border); background: var(--c-white); }
.compare__inner { display: flex; align-items: center; gap: 20px; min-height: 72px; }
.compare__list { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(180px, 1fr); gap: 20px; overflow-x: auto; list-style: none; }
.compare__list > li { display: grid; align-content: start; justify-items: start; gap: 10px; }
.compare__hl { display: grid; gap: 4px; padding-left: 18px; list-style: disc; font-size: var(--fs-small); }
</style>
