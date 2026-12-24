<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useUiStore } from '~/stores/ui'
import { mainNav, utilityNav } from '~/utils/navigation'

withDefaults(defineProps<{ accountTo?: string }>(), { accountTo: '/account' })
const cart = useCartStore()
const cartCount = computed(() => cart.count)

const ui = useUiStore()
const { megaMenuId, isMobileMenuOpen, isSearchOpen } = storeToRefs(ui)
const route = useRoute()
const headerEl = ref<HTMLElement | null>(null)

const activeItem = computed(() => mainNav.find((i) => i.id === megaMenuId.value && i.columns?.length) ?? null)
const panelId = (id: string): string => `mega-${id}`

// Hover niyeti: yanlışlıkla geçişlerde menü titremesin.
const OPEN_DELAY = 120
const CLOSE_DELAY = 160
let timer: ReturnType<typeof setTimeout> | undefined

function clearTimer(): void {
  if (timer) clearTimeout(timer)
  timer = undefined
}

function hoverOpen(id: string): void {
  clearTimer()
  const hasPanel = mainNav.some((i) => i.id === id && i.columns?.length)
  if (megaMenuId.value) {
    // Menü zaten açıksa öğeler arasında anında geçiş
    if (hasPanel) ui.openMegaMenu(id)
    else ui.closeMegaMenu()
    return
  }
  if (hasPanel) timer = setTimeout(() => ui.openMegaMenu(id), OPEN_DELAY)
}

function hoverClose(): void {
  clearTimer()
  timer = setTimeout(() => ui.closeMegaMenu(), CLOSE_DELAY)
}

function toggleMega(id: string): void {
  clearTimer()
  if (megaMenuId.value === id) ui.closeMegaMenu()
  else ui.openMegaMenu(id)
}

function onKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape' && megaMenuId.value) {
    const id = megaMenuId.value
    ui.closeMegaMenu()
    headerEl.value?.querySelector<HTMLButtonElement>(`[aria-controls="${panelId(id)}"]`)?.focus()
  }
}

function onPointerDown(e: PointerEvent): void {
  if (megaMenuId.value && headerEl.value && e.target instanceof Node && !headerEl.value.contains(e.target)) {
    ui.closeMegaMenu()
  }
}

watch(
  () => route.fullPath,
  () => ui.resetOnNavigation(),
)

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => {
  clearTimer()
  document.removeEventListener('pointerdown', onPointerDown)
})

const cartLabel = computed(() =>
  cartCount.value > 0 ? `Sepetinizde ${cartCount.value} ürün var. Sepeti aç.` : 'Sepetiniz boş. Sepeti aç.',
)
</script>

<template>
  <header ref="headerEl" class="app-header" @keydown="onKeydown">
    <!-- Üst yardımcı şerit (yalnızca masaüstü) -->
    <div class="app-header__util">
      <div class="container app-header__util-inner">
        <NuxtLink to="/" class="app-header__logo" aria-label="DYSNKLON ana sayfa">
          <BaseLogo :height="28" />
        </NuxtLink>
        <nav aria-label="Yardımcı bağlantılar">
          <ul class="app-header__util-list">
            <li v-for="l in utilityNav" :key="l.label">
              <NuxtLink :to="l.to" class="app-header__util-link">{{ l.label }}</NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <!-- Ana satır -->
    <div class="app-header__main">
      <div class="container app-header__main-inner">
        <button
          type="button"
          class="app-header__icon-btn app-header__burger"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="mobile-menu"
          :aria-label="isMobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'"
          @click="ui.togglePanel('mobile-menu')"
        >
          <BaseIcon :name="isMobileMenuOpen ? 'close' : 'menu'" :size="26" />
        </button>

        <NuxtLink to="/" class="app-header__logo app-header__logo--compact" aria-label="DYSNKLON ana sayfa">
          <BaseLogo :height="24" />
        </NuxtLink>

        <nav class="app-header__nav" aria-label="Ana menü">
          <ul class="app-header__nav-list" @mouseleave="hoverClose">
            <NavigationItem
              v-for="item in mainNav"
              :key="item.id"
              :item="item"
              :open="megaMenuId === item.id"
              :panel-id="panelId(item.id)"
              @enter="hoverOpen(item.id)"
              @toggle="toggleMega(item.id)"
            />
          </ul>
        </nav>

        <div class="app-header__actions">
          <SearchBar class="app-header__search" :expanded="isSearchOpen" @open="ui.openPanel('search')" />
          <a href="/cart" class="app-header__icon-btn app-header__cart" :aria-label="cartLabel" aria-haspopup="dialog" @click.prevent="ui.openPanel('mini-cart')">
            <BaseIcon name="basket" :size="26" />
            <ClientOnly>
              <span v-if="cartCount > 0" class="app-header__badge" aria-hidden="true">{{ cartCount }}</span>
            </ClientOnly>
          </a>
        </div>
      </div>
    </div>

    <MegaMenu
      v-if="activeItem"
      :key="activeItem.id"
      :item="activeItem"
      :panel-id="panelId(activeItem.id)"
      @enter="clearTimer"
      @leave="hoverClose"
      @navigate="ui.closeMegaMenu()"
    />

    <MobileMenu />
  </header>
</template>

<style scoped>
.app-header {
  position: relative;
  z-index: var(--z-header);
  background: var(--c-black);
  color: var(--c-white);
}
.app-header__util { border-bottom: 1px solid #333; }
.app-header__util-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-util-h);
}
.app-header__util-list { display: flex; align-items: center; gap: 23px; list-style: none; }
.app-header__util-link { color: var(--c-white); font-size: var(--fs-xs); text-decoration: none; }
.app-header__util-link:hover { text-decoration: underline; text-underline-offset: 4px; }
.app-header__logo { display: inline-flex; color: var(--c-white); }
.app-header__main-inner {
  display: flex;
  align-items: stretch;
  height: var(--header-nav-h);
}
.app-header__nav { display: flex; flex: 1; min-width: 0; }
.app-header__nav-list { display: flex; margin-left: -11.3px; list-style: none; }
.app-header__actions {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-left: auto;
}
.app-header__actions > :last-child { margin-right: -10px; }
.app-header__search { width: 214px; }
.app-header__icon-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--c-white);
}
.app-header__badge {
  position: absolute;
  top: 1px;
  right: 0;
  display: grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: var(--radius-pill);
  background: var(--c-green);
  color: var(--c-text-strong);
  font-size: 11px;
  font-weight: var(--fw-medium);
}
.app-header__burger,
.app-header__logo--compact { display: none; }

/* 1280–1439: sekiz menü öğesi arama kutusunun altına taşmasın */
@media (min-width: 1280px) and (max-width: 1439px) {
  .app-header__search { width: 140px; }
  .app-header__actions { gap: 6px; }
  .app-header__nav-list :deep(.nav-item__link) { padding-inline: 7px; font-size: var(--fs-small); }
  .app-header__nav-list { margin-left: -7px; }
}

/* Tablet ve mobil: tek satırlı header (referans ~1040px ve 500px gözlemleri) */
@media (max-width: 1279px) {
  .app-header__util,
  .app-header__nav { display: none; }
  .app-header__burger,
  .app-header__logo--compact { display: inline-flex; }
  .app-header__main-inner {
    align-items: center;
    gap: 12px;
    height: var(--header-h-mobile);
  }
  .app-header__burger { margin-left: -8px; }
  .app-header__actions { flex: 1; justify-content: flex-end; gap: 8px; }
  .app-header__search { width: auto; flex: 0 1 245px; }
}
@media (max-width: 389px) {
  .app-header__main-inner { gap: 6px; }
}
</style>
