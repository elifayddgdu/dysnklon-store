import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useUiStore } from '~/stores/ui'

describe('ui store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('aynı anda tek katman açık tutar ve mega menüyü kapatır', () => {
    const ui = useUiStore()
    ui.openMegaMenu('floorcare')
    ui.openPanel('search')
    expect(ui.isSearchOpen).toBe(true)
    expect(ui.megaMenuId).toBeNull()
    ui.openPanel('mobile-menu')
    expect(ui.isSearchOpen).toBe(false)
    expect(ui.isMobileMenuOpen).toBe(true)
  })

  it('toggle ve navigasyon sıfırlaması', () => {
    const ui = useUiStore()
    ui.togglePanel('mini-cart')
    expect(ui.isMiniCartOpen).toBe(true)
    ui.togglePanel('mini-cart')
    expect(ui.isAnyPanelOpen).toBe(false)
    ui.openPanel('filters')
    ui.openMegaMenu('air')
    ui.resetOnNavigation()
    expect(ui.activePanel).toBeNull()
    expect(ui.megaMenuId).toBeNull()
  })
})
