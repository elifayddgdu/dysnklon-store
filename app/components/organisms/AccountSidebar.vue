<script setup lang="ts">
import { useAuth } from '~/composables/useAuth'
const route = useRoute()
const { displayName, logout } = useAuth()
const links = [
  { to: '/account', label: 'Hesap özeti', icon: 'user' },
  { to: '/account/orders', label: 'Siparişlerim', icon: 'basket' },
  { to: '/account/favorites', label: 'Favorilerim', icon: 'heart' },
  { to: '/account/addresses', label: 'Adreslerim', icon: 'location' },
  { to: '/account/profile', label: 'Profilim', icon: 'shield' },
] as const

function isActive(to: string): boolean {
  return to === '/account' ? route.path === '/account' : route.path.startsWith(to)
}
</script>

<template>
  <aside class="acc-side" aria-label="Hesap menüsü">
    <div class="acc-side__user">
      <BaseAvatar :name="displayName || 'Kullanıcı'" :size="48" />
      <div>
        <p class="acc-side__hello">Merhaba,</p>
        <p class="acc-side__name">{{ displayName }}</p>
      </div>
    </div>
    <nav>
      <ul class="acc-side__list">
        <li v-for="l in links" :key="l.to">
          <NuxtLink :to="l.to" class="acc-side__link" :class="{ 'is-active': isActive(l.to) }" :aria-current="isActive(l.to) ? 'page' : undefined">
            <BaseIcon :name="l.icon" :size="20" />{{ l.label }}
          </NuxtLink>
        </li>
        <li>
          <button type="button" class="acc-side__link" @click="logout"><BaseIcon name="logout" :size="20" />Çıkış yap</button>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<style scoped>
.acc-side { display: grid; gap: 24px; align-content: start; }
.acc-side__user { display: flex; align-items: center; gap: 14px; }
.acc-side__hello { font-size: var(--fs-small); color: var(--c-text-muted); }
.acc-side__name { font-size: 1.125rem; color: var(--c-text-strong); }
.acc-side__list { display: grid; list-style: none; border-top: 1px solid var(--c-border); }
.acc-side__link { display: flex; align-items: center; gap: 12px; width: 100%; padding: 16px 4px; border: 0; border-bottom: 1px solid var(--c-border); background: none; color: var(--c-text-strong); text-decoration: none; font-size: var(--fs-body); text-align: left; }
.acc-side__link:hover { background: var(--c-bg-soft); }
.acc-side__link.is-active { font-weight: var(--fw-semibold); box-shadow: inset 3px 0 0 var(--c-text-strong); padding-left: 14px; }
@media (max-width: 1023px) {
  .acc-side__list { display: flex; overflow-x: auto; border: 0; gap: 4px; }
  .acc-side__link { white-space: nowrap; padding: 12px; border: 1px solid var(--c-border); }
  .acc-side__link.is-active { box-shadow: none; border-color: var(--c-text-strong); padding-left: 12px; }
}
</style>
