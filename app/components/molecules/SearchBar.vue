<script setup lang="ts">
// Header'daki arama kutusu: referansta olduğu gibi gerçek input değil, tam ekran arama katmanını açan bir tetikleyicidir.
withDefaults(defineProps<{ placeholder?: string; expanded?: boolean }>(), { placeholder: 'Ara', expanded: false })
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <button
    type="button"
    class="search-bar"
    aria-haspopup="dialog"
    :aria-expanded="expanded"
    aria-label="Web sitesinde ara"
    @click="emit('open')"
  >
    <BaseIcon name="search" :size="22" />
    <span class="search-bar__placeholder">{{ placeholder }}</span>
  </button>
</template>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--c-white);
  color: var(--c-text-strong);
  text-align: left;
  font-size: var(--fs-nav);
}
.search-bar__placeholder { color: var(--c-text); }
</style>
