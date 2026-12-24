<script setup lang="ts">
import { ref } from 'vue'
import type { Campaign } from '~/types'

/** Kampanya sayfalarındaki yapışkan koyu gri alt çubuk (referans: "Yıl sonu fırsatları ▾" + "Modeli Seçin") */
defineProps<{ campaigns: Campaign[]; current: string }>()
const open = ref(false)
</script>

<template>
  <div class="csub">
    <div class="container csub__inner">
      <div class="csub__menu">
        <button type="button" class="csub__toggle" :aria-expanded="open" aria-controls="csub-list" @click="open = !open">
          {{ current }} <BaseIcon :name="open ? 'chevron-up' : 'chevron-down'" :size="24" />
        </button>
        <ul v-show="open" id="csub-list" class="csub__list">
          <li><NuxtLink to="/campaigns" @click="open = false">Tüm fırsatlar</NuxtLink></li>
          <li v-for="c in campaigns" :key="c.slug"><NuxtLink :to="`/campaign/${c.slug}`" @click="open = false">{{ c.title }}</NuxtLink></li>
        </ul>
      </div>
      <NuxtLink to="/products" class="csub__cta">Modeli Seçin</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.csub { position: sticky; top: 0; z-index: var(--z-sticky); background: var(--c-subnav); color: var(--c-white); }
.csub__inner { display: flex; align-items: stretch; justify-content: space-between; min-height: 62px; }
.csub__menu { position: relative; flex: 1; max-width: 640px; }
.csub__toggle { display: flex; align-items: center; justify-content: space-between; width: 100%; height: 100%; padding: 0; border: 0; background: none; color: var(--c-white); font-size: 1.0625rem; }
.csub__list { position: absolute; top: 100%; left: 0; right: 0; display: grid; list-style: none; background: var(--c-subnav); border-top: 1px solid #555; }
.csub__list a { display: block; padding: 14px 0; color: var(--c-white); text-decoration: none; }
.csub__list a:hover { text-decoration: underline; }
.csub__cta { display: flex; align-items: center; padding: 0 64px; background: var(--c-green); color: var(--c-text-strong); text-decoration: none; font-size: 1.0625rem; }
.csub__cta:hover { background: var(--c-green-hover); }
@media (max-width: 767px) {
  .csub__cta { padding: 0 16px; font-size: var(--fs-small); }
  .csub__toggle { font-size: var(--fs-body); padding-right: 12px; }
}
</style>
