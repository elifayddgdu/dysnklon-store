import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseAvatar from '~/components/atoms/BaseAvatar.vue'

describe('BaseButton', () => {
  it('tıklamayı iletir', async () => {
    const w = mount(BaseButton, { slots: { default: 'Satın al' } })
    await w.trigger('click')
    expect(w.emitted('click')).toHaveLength(1)
    expect(w.classes()).toContain('base-button--primary')
  })

  it('pasif ve yükleniyor durumunda tıklamayı engeller', async () => {
    const w = mount(BaseButton, { props: { loading: true }, slots: { default: 'Gönder' } })
    expect(w.attributes('disabled')).toBeDefined()
    expect(w.attributes('aria-busy')).toBe('true')
    await w.trigger('click')
    expect(w.emitted('click')).toBeUndefined()
  })

  it('`to` verilince link olarak render edilir', () => {
    const w = mount(BaseButton, { props: { to: '/cart' }, slots: { default: 'Sepete git' } })
    expect(w.element.tagName).toBe('A')
    expect(w.attributes('href')).toBe('/cart')
  })
})

describe('BasePrice', () => {
  it('indirimde eski fiyatı üstü çizili gösterir', () => {
    const w = mount(BasePrice, { props: { amount: 47999, oldAmount: 55999 } })
    expect(w.find('del').text()).toContain('55.999,00 ₺')
    expect(w.find('.base-price__current').text()).toContain('47.999,00 ₺')
  })

  it('eski fiyat düşükse indirim göstermez', () => {
    const w = mount(BasePrice, { props: { amount: 100, oldAmount: 90 } })
    expect(w.find('del').exists()).toBe(false)
  })
})

describe('BaseRating', () => {
  it('kısmi yıldız doluluğunu hesaplar ve erişilebilir etiket üretir', () => {
    const w = mount(BaseRating, { props: { value: 3.8, count: 1223 } })
    const widths = w.findAll('.base-rating__clip').map((c) => (c.element as HTMLElement).style.width)
    expect(widths).toEqual(['100%', '100%', '100%', '80%', '0%'])
    expect(w.find('[role="img"]').attributes('aria-label')).toBe('5 üzerinden 3.8 yıldız, 1223 değerlendirme')
  })

  it('yorum sayısına tıklanınca olay yayar', async () => {
    const w = mount(BaseRating, { props: { value: 4, count: 10 } })
    await w.find('.base-rating__count').trigger('click')
    expect(w.emitted('count-click')).toHaveLength(1)
  })
})

describe('BaseAvatar', () => {
  it('Türkçe büyük harfle baş harfleri üretir', () => {
    const w = mount(BaseAvatar, { props: { name: 'ilkay şahin' } })
    expect(w.text()).toContain('İŞ')
  })
})
