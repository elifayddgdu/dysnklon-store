import { createFirebaseBackend } from '~/services/backend/firebase'
import { createLocalBackend } from '~/services/backend/local'
import type { Backend } from '~/services/backend/types'

/**
 * Veri katmanını seçer: Firebase yapılandırması varsa Firebase Auth + Firestore,
 * yoksa yerel demo modu. Anahtarlar yalnızca .env → runtimeConfig üzerinden gelir.
 */
export default defineNuxtPlugin({
  name: 'backend',
  setup() {
  const config = useRuntimeConfig().public
  const fb = config.firebase
  const hasFirebase = Boolean(fb.apiKey && fb.projectId && fb.appId)

  let backend: Backend
  if (hasFirebase) {
    backend = createFirebaseBackend(
      {
        apiKey: fb.apiKey,
        authDomain: fb.authDomain,
        projectId: fb.projectId,
        storageBucket: fb.storageBucket,
        messagingSenderId: fb.messagingSenderId,
        appId: fb.appId,
      },
      Boolean(config.useFirebaseEmulators),
    )
  } else {
    backend = createLocalBackend()
    if (import.meta.dev) console.info('[DYSNKLON] Firebase yapılandırması bulunamadı — yerel demo modu kullanılıyor.')
  }

  return { provide: { backend } }
  },
})
