import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface FocusTrapOptions {
  onEscape?: () => void
  /** Açılışta odaklanacak öğe; verilmezse ilk odaklanabilir öğe */
  initialFocus?: Ref<HTMLElement | null>
}

/**
 * Modal/çekmece için odak kapanı: Tab döngüsü, ESC, açılışta odak verme,
 * kapanışta odağı tetikleyen öğeye geri döndürme.
 */
export function useFocusTrap(container: Ref<HTMLElement | null>, active: Ref<boolean>, options: FocusTrapOptions = {}): void {
  let previouslyFocused: HTMLElement | null = null

  function focusables(): HTMLElement[] {
    if (!container.value) return []
    return Array.from(container.value.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    )
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation()
      options.onEscape?.()
      return
    }
    if (event.key !== 'Tab') return
    const items = focusables()
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) {
      event.preventDefault()
      return
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  async function activate(): Promise<void> {
    previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.addEventListener('keydown', onKeydown, true)
    await nextTick()
    const target = options.initialFocus?.value ?? focusables()[0] ?? container.value
    target?.focus()
  }

  function deactivate(): void {
    document.removeEventListener('keydown', onKeydown, true)
    previouslyFocused?.focus()
    previouslyFocused = null
  }

  watch(
    active,
    (isActive, wasActive) => {
      if (import.meta.server) return
      if (isActive) void activate()
      else if (wasActive) deactivate()
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    if (active.value) deactivate()
  })
}
