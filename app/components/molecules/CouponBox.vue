<script setup lang="ts">
import type { ImageAsset } from '~/types'
import { formatPrice } from '~/utils/format'

withDefaults(
  defineProps<{ basketPrice?: number | null; couponCode?: string; giftNote?: string; gifts?: ImageAsset[] }>(),
  { basketPrice: null, couponCode: undefined, giftNote: undefined, gifts: () => [] },
)
</script>

<template>
  <div class="coupon-box">
    <ul v-if="gifts.length" class="coupon-box__gifts" aria-label="Hediye ürünler">
      <li v-for="g in gifts" :key="g.src" class="coupon-box__gift">
        <BaseImage :src="g.src" :alt="g.alt" ratio="1 / 1" fit="contain" />
      </li>
    </ul>
    <p v-if="basketPrice !== null">Sepette: <strong>{{ formatPrice(basketPrice) }}</strong></p>
    <p v-if="couponCode">Kupon kodu: <strong>{{ couponCode }}</strong></p>
    <p v-if="giftNote" class="coupon-box__note">{{ giftNote }}</p>
    <slot />
  </div>
</template>

<style scoped>
.coupon-box {
  display: grid;
  gap: 2px;
  padding: 8px 12px 16px;
  background: var(--c-blue-soft);
  color: var(--c-blue);
  font-size: var(--fs-body);
  line-height: 1.5;
}
.coupon-box strong { font-weight: var(--fw-semibold); }
.coupon-box__gifts { display: flex; gap: 4px; margin-bottom: 10px; list-style: none; }
.coupon-box__gift { width: 58px; border: 1px solid var(--c-border-strong); background: var(--c-white); }
.coupon-box__note { margin-top: 14px; font-weight: var(--fw-medium); }
</style>
