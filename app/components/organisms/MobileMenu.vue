<script setup lang="ts">
import { useScrollLock } from '~/composables/useScrollLock'
import { useFocusTrap } from '~/composables/useFocusTrap'
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useUiStore } from '~/stores/ui'
import { mainNav, utilityNav } from '~/utils/navigation'

const ui = useUiStore()
const { isMobileMenuOpen } = storeToRefs(ui)
const panel = ref<HTMLElement | null>(null)
const expanded = ref<string | null>(null)

useScrollLock(isMobileMenuOpen)
useFocusTrap(panel, isMobileMenuOpen, { onEscape: () => ui.closePanel() })

function toggle(id: string): void {
  expanded.value = expanded.value === id ? null : id
}

function close(): void {
  ui.closePanel()
  expanded.value = null
}
</script>

<template>
  <Transition name="mobile-menu">
    <div
      v-if="isMobileMenuOpen"
      id="mobile-menu"
      ref="panel"
      class="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menü"
    >
      <nav class="container" aria-label="Ana menü">
        <ul class="mobile-menu__list">
          <li v-for="item in mainNav" :key="item.id" class="mobile-menu__item">
            <template v-if="item.columns?.length">
              <button
                type="button"
                class="mobile-menu__row"
                :aria-expanded="expanded === item.id"
                :aria-controls="`mm-${item.id}`"
                @click="toggle(item.id)"
              >
                <span class="mobile-menu__label">{{ item.label }}</span>
                <BaseIcon :name="expanded === item.id ? 'chevron-up' : 'chevron-down'" :size="26" />
              </button>
              <div v-show="expanded === item.id" :id="`mm-${item.id}`" class="mobile-menu__sub">
                <NuxtLink v-if="item.to" :to="item.to" class="mobile-menu__sublink mobile-menu__sublink--all" @click="close">
                  Tümünü gör
                </NuxtLink>
                <template v-for="col in item.columns" :key="col.heading">
                  <p class="mobile-menu__subheading">{{ col.heading }}</p>
                  <NuxtLink v-for="l in col.links" :key="l.label" :to="l.to" class="mobile-menu__sublink" @click="close">
                    {{ l.label }}
                  </NuxtLink>
                </template>
              </div>
            </template>
            <NuxtLink v-else-if="item.to" :to="item.to" class="mobile-menu__row" @click="close">
              <span class="mobile-menu__label">{{ item.label }}</span>
            </NuxtLink>
          </li>
          <li class="mobile-menu__item">
            <NuxtLink to="/account" class="mobile-menu__row" @click="close">
              <span class="mobile-menu__label">Hesabım</span>
              <BaseIcon name="user" :size="24" />
            </NuxtLink>
          </li>
        </ul>
        <ul class="mobile-menu__util">
          <li v-for="l in utilityNav" :key="l.label">
            <NuxtLink :to="l.to" class="mobile-menu__util-link" @click="close">{{ l.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
  </Transition>
</template>

<style scoped>
.mobile-menu {
  position: fixed;
  top: var(--header-h-mobile);
  left: 0;
  right: 0;
  bottom: 0;
  z-index: var(--z-drawer);
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--c-black);
  color: var(--c-white);
  padding-bottom: 48px;
}
.mobile-menu__list { list-style: none; }
.mobile-menu__item { border-bottom: 1px solid rgb(255 255 255 / 0.35); }
.mobile-menu__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 64px;
  padding: 12px 0;
  border: 0;
  background: none;
  color: var(--c-white);
  text-align: left;
  text-decoration: none;
  font-size: 1.125rem;
}
.mobile-menu__label { text-decoration: underline; text-underline-offset: 4px; }
.mobile-menu__sub { display: grid; gap: 4px; padding: 0 0 24px 12px; }
.mobile-menu__subheading { margin-top: 16px; font-size: var(--fs-micro); color: var(--c-text-on-dark-muted); }
.mobile-menu__sublink { padding: 8px 0; color: var(--c-white); text-decoration: none; font-size: var(--fs-body); }
.mobile-menu__sublink:hover { text-decoration: underline; }
.mobile-menu__sublink--all { font-weight: var(--fw-medium); }
.mobile-menu__util { display: grid; gap: 4px; margin-top: 28px; list-style: none; }
.mobile-menu__util-link { display: inline-block; padding: 14px 0; color: var(--c-white); font-size: var(--fs-small); text-underline-offset: 4px; }

.mobile-menu-enter-active,
.mobile-menu-leave-active { transition: opacity var(--dur) var(--ease), transform var(--dur) var(--ease); }
.mobile-menu-enter-from,
.mobile-menu-leave-to { opacity: 0; transform: translateY(-8px); }

@media (min-width: 1280px) {
  .mobile-menu { display: none; }
}
</style>
