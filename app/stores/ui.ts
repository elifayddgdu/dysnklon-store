import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

/** Aynı anda yalnızca bir tam ekran katman açık olabilir. */
export type UiPanel = 'search' | 'mobile-menu' | 'mini-cart' | 'filters' | null

export const useUiStore = defineStore('ui', () => {
  const activePanel = ref<UiPanel>(null)
  const megaMenuId = ref<string | null>(null)
  /** Giriş penceresi; başarılı girişten sonra çalıştırılacak eylem için sebep metni */
  const loginModal = ref<{ open: boolean; reason: string | null }>({ open: false, reason: null })
  const quickViewProductId = ref<string | null>(null)

  const isSearchOpen = computed(() => activePanel.value === 'search')
  const isMobileMenuOpen = computed(() => activePanel.value === 'mobile-menu')
  const isMiniCartOpen = computed(() => activePanel.value === 'mini-cart')
  const isFiltersOpen = computed(() => activePanel.value === 'filters')
  const isAnyPanelOpen = computed(() => activePanel.value !== null)

  function openPanel(panel: Exclude<UiPanel, null>): void {
    megaMenuId.value = null
    activePanel.value = panel
  }

  function closePanel(): void {
    activePanel.value = null
  }

  function togglePanel(panel: Exclude<UiPanel, null>): void {
    if (activePanel.value === panel) closePanel()
    else openPanel(panel)
  }

  function openMegaMenu(id: string): void {
    megaMenuId.value = id
  }

  function closeMegaMenu(): void {
    megaMenuId.value = null
  }

  function openLogin(reason: string | null = null): void {
    activePanel.value = null
    loginModal.value = { open: true, reason }
  }

  function closeLogin(): void {
    loginModal.value = { open: false, reason: null }
  }

  function openQuickView(productId: string): void {
    quickViewProductId.value = productId
  }

  function closeQuickView(): void {
    quickViewProductId.value = null
  }

  /** Rota değiştiğinde tüm geçici arayüz durumlarını sıfırla */
  function resetOnNavigation(): void {
    activePanel.value = null
    megaMenuId.value = null
    quickViewProductId.value = null
    loginModal.value = { open: false, reason: null }
  }

  return {
    activePanel,
    megaMenuId,
    isSearchOpen,
    isMobileMenuOpen,
    isMiniCartOpen,
    isFiltersOpen,
    isAnyPanelOpen,
    openPanel,
    closePanel,
    togglePanel,
    openMegaMenu,
    closeMegaMenu,
    loginModal,
    quickViewProductId,
    openLogin,
    closeLogin,
    openQuickView,
    closeQuickView,
    resetOnNavigation,
  }
})
