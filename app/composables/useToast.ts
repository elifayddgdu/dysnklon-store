export type ToastTone = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  tone: ToastTone
  message: string
  action?: { label: string; to: string }
}

let nextId = 1

/** Uygulama geneli bildirimler. Durum SSR'de istek başına ayrı tutulur (useState). */
export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function dismiss(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function show(message: string, tone: ToastTone = 'info', options: { action?: Toast['action']; duration?: number } = {}): number {
    const id = nextId++
    toasts.value = [...toasts.value.slice(-3), { id, tone, message, ...(options.action ? { action: options.action } : {}) }]
    if (import.meta.client) setTimeout(() => dismiss(id), options.duration ?? 4500)
    return id
  }

  return {
    toasts,
    show,
    dismiss,
    success: (m: string, o?: { action?: Toast['action'] }) => show(m, 'success', o),
    error: (m: string) => show(m, 'error', { duration: 6000 }),
    info: (m: string) => show(m, 'info'),
  }
}
