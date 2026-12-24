import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import Pagination from '~/components/molecules/Pagination.vue'
import FilterOption from '~/components/molecules/FilterOption.vue'
import Breadcrumb from '~/components/molecules/Breadcrumb.vue'
import type { FilterGroup } from '~/types'

describe('QuantitySelector', () => {
  it('artırır ve en fazla sınırında durur', async () => {
    const w = mount(QuantitySelector, {
      props: { modelValue: 2, max: 3, 'onUpdate:modelValue': (v: number) => w.setProps({ modelValue: v }) },
    })
    const plus = w.findAll('button')[1]!
    await plus.trigger('click')
    expect(w.props('modelValue')).toBe(3)
    expect(plus.attributes('disabled')).toBeDefined()
  })

  it('1 adette çöp kutusu gösterir ve kaldırma olayı yayar', async () => {
    const w = mount(QuantitySelector, { props: { modelValue: 1, productName: 'Cyclon X9' } })
    const minus = w.findAll('button')[0]!
    expect(minus.attributes('aria-label')).toBe('Cyclon X9 sepetten kaldır')
    await minus.trigger('click')
    expect(w.emitted('remove')).toHaveLength(1)
    expect(w.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('Pagination', () => {
  it('uzun listede boşluk (…) gösterir', () => {
    const w = mount(Pagination, { props: { page: 5, totalPages: 12 } })
    const labels = w.findAll('.pagination__btn, .pagination__gap').map((n) => n.text())
    expect(labels).toEqual(['', '1', '…', '3', '4', '5', '6', '7', '…', '12', ''])
    expect(w.find('[aria-current="page"]').text()).toBe('5')
  })

  it('sayfa seçince update:page yayar', async () => {
    const w = mount(Pagination, { props: { page: 1, totalPages: 3 } })
    await w.find('[aria-label="Sayfa 2"]').trigger('click')
    expect(w.emitted('update:page')).toEqual([[2]])
  })

  it('tek sayfada hiç render edilmez', () => {
    const w = mount(Pagination, { props: { page: 1, totalPages: 1 } })
    expect(w.find('nav').exists()).toBe(false)
  })
})

describe('FilterOption', () => {
  const group: FilterGroup = {
    key: 'tech',
    label: 'Teknoloji',
    options: [
      { value: 'hepa', label: 'HEPA' },
      { value: 'lcd', label: 'LCD' },
    ],
  }

  it('seçimi ekleyip çıkarır', async () => {
    const w = mount(FilterOption, {
      props: {
        group,
        modelValue: ['hepa'],
        'onUpdate:modelValue': (v: string[]) => w.setProps({ modelValue: v }),
      },
    })
    const boxes = w.findAll('input[type="checkbox"]')
    await boxes[1]!.setValue(true)
    expect(w.props('modelValue')).toEqual(['hepa', 'lcd'])
    await boxes[0]!.setValue(false)
    expect(w.props('modelValue')).toEqual(['lcd'])
  })
})

describe('Breadcrumb', () => {
  it('son öğeyi aria-current ile işaretler', () => {
    const w = mount(Breadcrumb, { props: { items: [{ label: 'Ürünler', to: '/products' }, { label: 'Cyclon X9' }] } })
    expect(w.find('a').attributes('href')).toBe('/products')
    expect(w.find('[aria-current="page"]').text()).toBe('Cyclon X9')
  })
})
