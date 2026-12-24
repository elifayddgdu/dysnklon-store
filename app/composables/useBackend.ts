import type { Backend } from '~/services/backend/types'

/** Yalnızca istemcide kullanılabilir (Firebase tarayıcı SDK'sı). */
export function useBackend(): Backend {
  const backend = useNuxtApp().$backend as Backend | undefined
  if (!backend) throw new Error('Veri katmanı yalnızca tarayıcıda kullanılabilir.')
  return backend
}
