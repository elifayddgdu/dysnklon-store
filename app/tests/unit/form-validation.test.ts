import { describe, expect, it } from 'vitest'
import { rules, useFormValidation } from '~/composables/useFormValidation'

describe('doğrulama kuralları', () => {
  it('Türkçe mesajlar ve geçerli değerler', () => {
    expect(rules.required()('')).toBe('Bu alan zorunludur.')
    expect(rules.email()('ali@ornek.com')).toBeNull()
    expect(rules.email()('ali@')).toMatch(/geçerli/)
    expect(rules.phoneTR()('5321234567')).toBeNull()
    expect(rules.phoneTR()('4321234567')).not.toBeNull()
    expect(rules.postalCode()('34710')).toBeNull()
    expect(rules.password()('kisa1')).not.toBeNull()
    expect(rules.password()('Şifreli123')).toBeNull()
  })

  it('hatalar gönderimden sonra görünür', () => {
    const f = useFormValidation({ email: '' }, { email: [rules.required(), rules.email()] })
    expect(f.errors.value.email).toBeNull()
    expect(f.validate()).toBe(false)
    expect(f.errors.value.email).toBe('Bu alan zorunludur.')
    f.values.email = 'a@b.co'
    expect(f.validate()).toBe(true)
  })
})
