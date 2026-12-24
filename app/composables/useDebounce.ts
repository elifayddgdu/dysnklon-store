import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/** Değeri `delay` ms sessizlikten sonra günceller (arama önerileri vb.) */
export function useDebounce<T>(source: Ref<T>, delay = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, (v) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = v
    }, delay)
  })
  onBeforeUnmount(() => timer && clearTimeout(timer))
  return debounced
}

/** Fonksiyon çağrılarını geciktirir */
export function useDebounceFn<A extends unknown[]>(fn: (...args: A) => void, delay = 300): (...args: A) => void {
  let timer: ReturnType<typeof setTimeout> | undefined
  return (...args: A) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
