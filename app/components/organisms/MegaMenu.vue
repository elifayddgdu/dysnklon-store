<script setup lang="ts">
import type { NavItem } from '~/types/ui'

defineProps<{ item: NavItem; panelId: string }>()
const emit = defineEmits<{ enter: []; leave: []; navigate: [] }>()
</script>

<template>
  <div
    :id="panelId"
    class="mega-menu"
    role="region"
    :aria-label="`${item.label} menüsü`"
    @mouseenter="emit('enter')"
    @mouseleave="emit('leave')"
  >
    <div class="container mega-menu__grid">
      <div v-for="col in item.columns" :key="col.heading" class="mega-menu__col">
        <h3 class="mega-menu__heading">{{ col.heading }}</h3>
        <ul class="mega-menu__list">
          <li v-for="link in col.links" :key="link.label">
            <NuxtLink :to="link.to" class="mega-menu__link" @click="emit('navigate')">{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mega-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  z-index: var(--z-mega);
  background: var(--c-mega);
  color: var(--c-white);
  animation: mega-in var(--dur-fast) var(--ease);
}
.mega-menu__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 32px;
  padding-top: 48px;
  padding-bottom: 40px;
}
.mega-menu__heading {
  margin-bottom: 23px;
  font-size: var(--fs-micro);
  font-weight: var(--fw-regular);
  color: var(--c-text-on-dark-muted);
}
.mega-menu__list { display: grid; gap: 5px; list-style: none; }
.mega-menu__link {
  display: inline-block;
  padding-block: 2px;
  color: var(--c-white);
  font-size: var(--fs-nav);
  line-height: 1.5;
  text-decoration: none;
}
.mega-menu__link:hover { text-decoration: underline; text-underline-offset: 4px; }
@keyframes mega-in {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: none; }
}
</style>
