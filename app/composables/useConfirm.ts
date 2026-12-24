export interface ConfirmOptions {
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface ConfirmState extends ConfirmOptions {
  open: boolean
}

let resolver: ((value: boolean) => void) | null = null

/** Promise tabanlı onay penceresi: `if (await confirm({...})) sil()` */
export function useConfirm() {
  const state = useState<ConfirmState>('confirm-dialog', () => ({ open: false, title: '', message: '' }))

  function confirm(options: ConfirmOptions): Promise<boolean> {
    resolver?.(false)
    state.value = { ...options, open: true }
    return new Promise<boolean>((resolve) => {
      resolver = resolve
    })
  }

  function settle(value: boolean): void {
    state.value = { ...state.value, open: false }
    resolver?.(value)
    resolver = null
  }

  return { state, confirm, settle }
}
