import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createFirebaseBackend } from '../../services/backend/firebase'
import type { AddressInput } from '../../types'

const written: Record<string, unknown>[] = []
const orders = [{ id: 'abc', data: () => ({ userId: 'u1', orderNumber: 'VX-20261224-0001' }) }]

vi.mock('firebase/app', () => ({ getApps: () => [], initializeApp: () => ({}) }))
vi.mock('firebase/auth', () => ({ getAuth: () => ({}) }))
vi.mock('firebase/firestore', () => ({
  initializeFirestore: () => ({}),
  collection: () => ({}),
  query: () => ({}),
  where: () => ({}),
  doc: () => ({}),
  setDoc: async (_ref: unknown, data: Record<string, unknown>) => void written.push(data),
  getDocs: async () => ({ docs: orders }),
}))

describe('Firebase veri katmanı (SDK taklit edilir)', () => {
  const backend = createFirebaseBackend({}, false)
  beforeEach(() => written.splice(0))

  it('adres düzenlerken güvenlik kurallarının reddedeceği id alanını yazmaz', async () => {
    const input = { title: 'Ev', id: 'a1', userId: 'u1' } as unknown as AddressInput
    await backend.data.saveAddress('u1', input, 'a1')
    expect(written[0]).toEqual({ title: 'Ev', userId: 'u1' })
  })

  it('siparişi belge kimliği veya sipariş numarasıyla bulur, yoksa null döner', async () => {
    expect((await backend.data.getOrder('u1', 'abc'))?.id).toBe('abc')
    expect((await backend.data.getOrder('u1', 'VX-20261224-0001'))?.id).toBe('abc')
    expect(await backend.data.getOrder('u1', 'yok')).toBeNull()
  })
})
