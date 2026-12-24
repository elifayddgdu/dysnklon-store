import { computed, reactive, type ComputedRef } from 'vue'

export type Rule<V> = (value: V, all?: Record<string, unknown>) => string | null

/** Hazır doğrulama kuralları (Türkçe mesajlar) */
export const rules = {
  required:
    (msg = 'Bu alan zorunludur.'): Rule<unknown> =>
    (v) =>
      v === null || v === undefined || (typeof v === 'string' && v.trim() === '') || v === false ? msg : null,
  email:
    (msg = 'Lütfen geçerli bir e-posta adresi girin.'): Rule<string> =>
    (v) =>
      !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : msg,
  minLength:
    (n: number, msg?: string): Rule<string> =>
    (v) =>
      !v || v.length >= n ? null : (msg ?? `En az ${n} karakter olmalıdır.`),
  maxLength:
    (n: number, msg?: string): Rule<string> =>
    (v) =>
      !v || v.length <= n ? null : (msg ?? `En fazla ${n} karakter olabilir.`),
  /** "5" öneki sonrası 9 hane: 5XX XXX XX XX */
  phoneTR:
    (msg = 'Telefon numarasını 5 ile başlayan 10 hane olarak girin.'): Rule<string> =>
    (v) =>
      !v || /^5\d{9}$/.test(v.replace(/\D/g, '')) ? null : msg,
  postalCode:
    (msg = 'Posta kodu 5 haneli olmalıdır.'): Rule<string> =>
    (v) =>
      !v || /^\d{5}$/.test(v.trim()) ? null : msg,
  password:
    (msg = 'Şifre en az 8 karakter olmalı, harf ve rakam içermelidir.'): Rule<string> =>
    (v) =>
      !v || (v.length >= 8 && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v) && /\d/.test(v)) ? null : msg,
  sameAs:
    (field: string, msg = 'Değerler eşleşmiyor.'): Rule<string> =>
    (v, all) =>
      v === all?.[field] ? null : msg,
}

type Schema<T> = { [K in keyof T]?: Rule<T[K]>[] }

/**
 * Basit form doğrulama: alan dokunulduğunda veya gönderimde hata gösterir.
 * const { values, errors, validate, touch } = useFormValidation({ email: '' }, { email: [rules.required(), rules.email()] })
 */
export function useFormValidation<T extends Record<string, unknown>>(initial: T, schema: Schema<T>) {
  const values = reactive({ ...initial }) as T
  const touched = reactive<Record<string, boolean>>({})
  const submitted = reactive({ value: false })

  function errorFor(key: keyof T): string | null {
    const list = schema[key] ?? []
    for (const rule of list) {
      const msg = rule(values[key], values as Record<string, unknown>)
      if (msg) return msg
    }
    return null
  }

  const allErrors = computed(() => {
    const out: Partial<Record<keyof T, string | null>> = {}
    for (const key of Object.keys(schema) as (keyof T)[]) out[key] = errorFor(key)
    return out
  })

  const errors: ComputedRef<Partial<Record<keyof T, string | null>>> = computed(() => {
    const out: Partial<Record<keyof T, string | null>> = {}
    for (const key of Object.keys(schema) as (keyof T)[]) {
      out[key] = submitted.value || touched[key as string] ? (allErrors.value[key] ?? null) : null
    }
    return out
  })

  const isValid = computed(() => Object.values(allErrors.value).every((e) => !e))

  function touch(key: keyof T): void {
    touched[key as string] = true
  }

  /** Tüm alanları doğrular; geçerliyse true. */
  function validate(): boolean {
    submitted.value = true
    return isValid.value
  }

  function reset(next: Partial<T> = {}): void {
    Object.assign(values, initial, next)
    submitted.value = false
    for (const k of Object.keys(touched)) touched[k] = false
  }

  return { values, errors, isValid, touch, validate, reset }
}
