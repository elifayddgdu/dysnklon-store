<script setup lang="ts">
import type { BadgeTone } from '~/types'

withDefaults(defineProps<{ tone?: BadgeTone; variant?: 'solid' | 'outline' | 'text' }>(), {
  tone: 'coupon',
  variant: 'solid',
})
</script>

<template>
  <span class="base-badge" :class="[`base-badge--${tone}`, `base-badge--${variant}`]"><slot /></span>
</template>

<style scoped>
.base-badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 2px 10px;
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  line-height: 1.2;
  white-space: nowrap;
}
.base-badge--text {
  min-height: auto;
  padding: 0;
  font-weight: var(--fw-regular);
  font-size: var(--fs-body);
}
.base-badge--solid.base-badge--coupon,
.base-badge--solid.base-badge--limited { background: var(--c-blue); color: var(--c-white); }
.base-badge--solid.base-badge--exclusive,
.base-badge--solid.base-badge--bestseller { background: var(--c-black); color: var(--c-white); }
.base-badge--solid.base-badge--new { background: var(--c-orange); color: var(--c-white); }
.base-badge--outline { border: 1px solid currentColor; font-weight: var(--fw-regular); }
.base-badge--outline.base-badge--new,
.base-badge--text.base-badge--new { color: var(--c-orange); }
.base-badge--outline.base-badge--coupon,
.base-badge--text.base-badge--coupon { color: var(--c-blue); }
.base-badge--outline.base-badge--exclusive,
.base-badge--outline.base-badge--bestseller { color: var(--c-black); }
</style>
