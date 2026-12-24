<script setup lang="ts">
import { computed } from 'vue'
import { formatPrice } from '~/utils/format'

const props = withDefaults(
  defineProps<{
    amount: number
    /** İndirim öncesi fiyat; verilirse üstü çizili gösterilir. */
    oldAmount?: number | null
    size?: 'sm' | 'md' | 'lg'
    tone?: 'default' | 'blue' | 'strong'
  }>(),
  { oldAmount: null, size: 'md', tone: 'default' },
)

const hasDiscount = computed(() => props.oldAmount !== null && props.oldAmount > props.amount)
</script>

<template>
  <span class="base-price" :class="[`base-price--${size}`, `base-price--${tone}`]">
    <del v-if="hasDiscount && oldAmount !== null" class="base-price__old">
      <span class="visually-hidden">Eski fiyat:</span>{{ formatPrice(oldAmount) }}
    </del>
    <span class="base-price__current">
      <span v-if="hasDiscount" class="visually-hidden">Yeni fiyat:</span>{{ formatPrice(amount) }}
    </span>
  </span>
</template>

<style scoped>
.base-price {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 10px;
  color: var(--c-text-strong);
}
.base-price__old {
  color: var(--c-text-muted);
  font-size: 0.85em;
}
.base-price--sm { font-size: var(--fs-body); }
.base-price--md { font-size: var(--fs-price); }
.base-price--lg { font-size: var(--fs-price-lg); font-weight: var(--fw-medium); }
.base-price--blue .base-price__current { color: var(--c-blue); }
.base-price--strong { font-weight: var(--fw-semibold); }
</style>
