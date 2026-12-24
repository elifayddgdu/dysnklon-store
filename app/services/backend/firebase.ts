import { getApps, initializeApp, type FirebaseOptions } from 'firebase/app'
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  orderBy,
  query,
  setDoc,
  where,
  type DocumentData,
} from 'firebase/firestore'
import type { Address, AddressInput, Cart, FavoritesDoc, Order, Review, User } from '~/types'
import { BackendError, type AuthUser, type Backend } from './types'

const AUTH_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-posta adresi veya şifre hatalı.',
  'auth/wrong-password': 'E-posta adresi veya şifre hatalı.',
  'auth/user-not-found': 'Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.',
  'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir hesap var.',
  'auth/weak-password': 'Şifre çok zayıf. En az 8 karakter kullanın.',
  'auth/invalid-email': 'Lütfen geçerli bir e-posta adresi girin.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.',
  'auth/popup-closed-by-user': 'Google ile giriş penceresi kapatıldı.',
  'auth/network-request-failed': 'Ağ bağlantısı kurulamadı. Lütfen tekrar deneyin.',
  'auth/operation-not-allowed': 'Bu giriş yöntemi Firebase projesinde açık değil.',
  'auth/configuration-not-found': 'Firebase Authentication henüz etkinleştirilmemiş.',
  'auth/unauthorized-domain': 'Bu adres Firebase yetkili alan adları listesinde yok.',
  'failed-precondition': 'Veritabanı indeksi henüz hazır değil.',
  'permission-denied': 'Bu işlem için yetkiniz yok.',
  unavailable: 'Veritabanına şu anda ulaşılamıyor. Lütfen tekrar deneyin.',
}

function wrap(err: unknown): BackendError {
  const code = (err as { code?: string }).code ?? 'unknown'
  return new BackendError(AUTH_MESSAGES[code] ?? 'İşlem tamamlanamadı. Lütfen tekrar deneyin.', code)
}

async function guard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    throw err instanceof BackendError ? err : wrap(err)
  }
}

function toAuthUser(u: FirebaseUser): AuthUser {
  return { uid: u.uid, email: u.email ?? '', displayName: u.displayName ?? u.email?.split('@')[0] ?? 'Kullanıcı' }
}

/** Firestore belgesini tipli nesneye çevirir (belge kimliğini `id` alanına koyar). */
function withId<T>(id: string, data: DocumentData): T {
  return { ...data, id } as T
}

export function createFirebaseBackend(options: FirebaseOptions, useEmulators: boolean): Backend {
  const app = getApps()[0] ?? initializeApp(options)
  const auth = getAuth(app)
  auth.languageCode = 'tr'
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true })
  if (useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8080)
  }

  return {
    mode: 'firebase',
    auth: {
      onChange: (cb) => onAuthStateChanged(auth, (u) => cb(u ? toAuthUser(u) : null)),
      register: (email, password, displayName) =>
        guard(async () => {
          const cred = await createUserWithEmailAndPassword(auth, email, password)
          await updateProfile(cred.user, { displayName })
          return { ...toAuthUser(cred.user), displayName }
        }),
      login: (email, password) => guard(async () => toAuthUser((await signInWithEmailAndPassword(auth, email, password)).user)),
      loginWithGoogle: () => guard(async () => toAuthUser((await signInWithPopup(auth, new GoogleAuthProvider())).user)),
      logout: () => guard(() => signOut(auth)),
      resetPassword: (email) => guard(() => sendPasswordResetEmail(auth, email)),
      updateDisplayName: (displayName) =>
        guard(async () => {
          if (!auth.currentUser) throw new BackendError('Oturum bulunamadı.', 'no-session')
          await updateProfile(auth.currentUser, { displayName })
        }),
    },
    data: {
      getUser: (uid) => guard(async () => {
        const snap = await getDoc(doc(db, 'users', uid))
        return snap.exists() ? (snap.data() as User) : null
      }),
      // merge yok: her çağrı profilin tamamını yazar; silinen telefon eski kayıtta kalmaz
      saveUser: (user) => guard(() => setDoc(doc(db, 'users', user.uid), user)),
      getCart: (uid) => guard(async () => {
        const snap = await getDoc(doc(db, 'carts', uid))
        return snap.exists() ? (snap.data() as Cart) : null
      }),
      saveCart: (cart) => guard(() => setDoc(doc(db, 'carts', cart.userId), cart)),
      listOrders: (uid) => guard(async () => {
        const q = query(collection(db, 'orders'), where('userId', '==', uid), orderBy('createdAt', 'desc'))
        return (await getDocs(q)).docs.map((d) => withId<Order>(d.id, d.data()))
      }),
      // Belge kimliği veya sipariş numarası kabul edilir. Olmayan bir belgeyi okumak kurallarca
      // reddedildiğinden sipariş, kullanıcının kendi listesi içinde aranır.
      getOrder: (uid, orderId) => guard(async () => {
        const q = query(collection(db, 'orders'), where('userId', '==', uid))
        const found = (await getDocs(q)).docs.find((d) => d.id === orderId || d.data().orderNumber === orderId)
        return found ? withId<Order>(found.id, found.data()) : null
      }),
      createOrder: (order) => guard(async () => {
        const ref = await addDoc(collection(db, 'orders'), order)
        return { ...order, id: ref.id }
      }),
      getFavorites: (uid) => guard(async () => {
        const snap = await getDoc(doc(db, 'favorites', uid))
        return snap.exists() ? (snap.data() as FavoritesDoc) : null
      }),
      saveFavorites: (fav) => guard(() => setDoc(doc(db, 'favorites', fav.userId), fav)),
      listAddresses: (uid) => guard(async () => {
        const q = query(collection(db, 'addresses'), where('userId', '==', uid))
        return (await getDocs(q)).docs.map((d) => withId<Address>(d.id, d.data()))
      }),
      saveAddress: (uid, input: AddressInput, id) => guard(async () => {
        // Düzenleme formu `id` alanını da geri gönderir; kurallar fazladan alanı reddeder
        const { id: _id, ...fields } = input as AddressInput & { id?: string }
        const data = { ...fields, userId: uid }
        if (id) {
          await setDoc(doc(db, 'addresses', id), data)
          return { ...data, id }
        }
        const ref = await addDoc(collection(db, 'addresses'), data)
        return { ...data, id: ref.id }
      }),
      deleteAddress: (_uid, id) => guard(() => deleteDoc(doc(db, 'addresses', id))),
      listReviews: (productId) => guard(async () => {
        const q = query(collection(db, 'reviews'), where('productId', '==', productId), orderBy('createdAt', 'desc'))
        return (await getDocs(q)).docs.map((d) => withId<Review>(d.id, d.data()))
      }),
      createReview: (review) => guard(async () => {
        const ref = await addDoc(collection(db, 'reviews'), review)
        return { ...review, id: ref.id }
      }),
    },
  }
}
