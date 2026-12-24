<script setup lang="ts">
import type { NavItem } from '~/types/ui'

defineProps<{ item: NavItem; open: boolean; panelId: string }>()
const emit = defineEmits<{ toggle: []; enter: []; leave: [] }>()
</script>

<template>
  <li class="nav-item" :class="{ 'is-open': open }" @mouseenter="emit('enter')" @mouseleave="emit('leave')">
    <NuxtLink v-if="item.to" :to="item.to" class="nav-item__link">{{ item.label }}</NuxtLink>
    <span v-else class="nav-item__link">{{ item.label }}</span>
    <button
      v-if="item.columns?.length"
      type="button"
      class="nav-item__toggle"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="emit('toggle')"
    >
      <span class="visually-hidden">{{ item.label }} alt menüsü</span>
      <BaseIcon name="chevron-down" :size="14" />
    </button>
    <slot />
  </li>
</template>

<style scoped>
.nav-item { display: flex; align-items: stretch; }
.nav-item__link {
  display: flex;
  align-items: center;
  padding: 0 11.3px;
  color: var(--c-white);
  font-size: var(--fs-nav);
  text-decoration: none;
  white-space: nowrap;
  transition: background-color var(--dur-fast) var(--ease);
}
.nav-item.is-open .nav-item__link,
.nav-item__link:hover {
  background: var(--c-mega);
  text-decoration: underline;
  text-underline-offset: 5px;
}
/* Referanstaki gibi: alt menü butonu yalnızca klavye odağında görünür */
.nav-item__toggle {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
  color: var(--c-white);
  clip: rect(0, 0, 0, 0);
}
.nav-item__toggle:focus-visible {
  position: static;
  width: 22px;
  height: auto;
  clip: auto;
  display: grid;
  place-items: center;
}
</style>
