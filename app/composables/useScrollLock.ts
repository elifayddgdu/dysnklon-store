import { onBeforeUnmount, watch, type Ref } from 'vue'

const CLASS = 'is-scroll-locked'
let lockCount = 0

/** `active` true iken body kaydırmasını kilitler. Birden fazla katman için sayaç tutar. */
export function useScrollLock(active: Ref<boolean>): void {
  let locked = false

  function apply(next: boolean): void {
    if (import.meta.server || next === locked) return
    locked = next
    lockCount += next ? 1 : -1
    document.body.classList.toggle(CLASS, lockCount > 0)
  }

  watch(active, apply, { immediate: true })
  onBeforeUnmount(() => apply(false))
}
