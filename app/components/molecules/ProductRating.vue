<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

withDefaults(defineProps<{ rating: number; count: number; to?: RouteLocationRaw; size?: number }>(), {
  to: undefined,
  size: 20,
})
const emit = defineEmits<{ 'show-reviews': [] }>()
</script>

<template>
  <div class="product-rating">
    <BaseRating :value="rating" :count="count" :size="size" @count-click="emit('show-reviews')" />
    <NuxtLink v-if="to" :to="to" class="visually-hidden">Tüm değerlendirmeleri oku</NuxtLink>
  </div>
</template>

<style scoped>
.product-rating { display: inline-flex; }
</style>
