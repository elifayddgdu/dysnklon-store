<script setup lang="ts">
import type { Address } from '~/types'

defineProps<{ address: Address; selectable?: boolean; selected?: boolean }>()
const emit = defineEmits<{ select: []; edit: []; remove: [] }>()
</script>

<template>
  <article class="address-card" :class="{ 'is-selected': selected, 'is-selectable': selectable }">
    <header class="address-card__head">
      <label v-if="selectable" class="address-card__select">
        <input type="radio" name="address" :checked="selected" class="address-card__radio" @change="emit('select')">
        <span class="address-card__dot" aria-hidden="true" />
        <span class="address-card__title">{{ address.title }}</span>
      </label>
      <h3 v-else class="address-card__title">{{ address.title }}</h3>
      <BaseTag v-if="address.isDefault" tone="muted">Varsayılan</BaseTag>
    </header>
    <address class="address-card__body">
      <strong>{{ address.firstName }} {{ address.lastName }}</strong><br>
      {{ address.neighbourhood }}, {{ address.street }}<template v-if="address.building">, {{ address.building }}</template><br>
      {{ address.postalCode }} {{ address.district }} / {{ address.city }}<br>
      {{ address.phone }}
    </address>
    <footer class="address-card__actions">
      <BaseButton variant="link" @click="emit('edit')">Düzenle</BaseButton>
      <BaseButton variant="link" @click="emit('remove')">Sil</BaseButton>
    </footer>
  </article>
</template>

<style scoped>
.address-card { display: grid; gap: 12px; padding: 20px; border: 1px solid var(--c-border-strong); background: var(--c-white); }
.address-card.is-selected { border-color: var(--c-text-strong); box-shadow: inset 0 0 0 1px var(--c-text-strong); }
.address-card__head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.address-card__select { display: inline-flex; align-items: center; gap: 12px; cursor: pointer; }
.address-card__radio { position: absolute; opacity: 0; width: 1px; height: 1px; }
.address-card__dot { width: 22px; height: 22px; border: 1px solid var(--c-text); border-radius: 50%; display: grid; place-items: center; }
.address-card__radio:checked + .address-card__dot::after { content: ''; width: 12px; height: 12px; border-radius: 50%; background: var(--c-text-strong); }
.address-card__radio:focus-visible + .address-card__dot { outline: 2px solid var(--c-focus); outline-offset: 2px; }
.address-card__title { font-size: var(--fs-body); font-weight: var(--fw-medium); color: var(--c-text-strong); }
.address-card__body { font-style: normal; font-size: var(--fs-small); line-height: 1.6; }
.address-card__actions { display: flex; gap: 20px; font-size: var(--fs-small); }
</style>
