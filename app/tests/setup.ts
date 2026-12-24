// Nuxt otomatik içe aktarımları test ortamında yok: bileşenleri ve NuxtLink'i global olarak kaydet.
import { config, RouterLinkStub } from '@vue/test-utils'
import { defineComponent, h } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseSpinner from '~/components/atoms/BaseSpinner.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import AccordionItem from '~/components/molecules/AccordionItem.vue'

const NuxtLink = defineComponent({
  name: 'NuxtLink',
  props: { to: { type: [String, Object], required: true } },
  setup(props, { slots, attrs }) {
    return () => h('a', { ...attrs, href: typeof props.to === 'string' ? props.to : '#' }, slots.default?.())
  },
})

config.global.components = { BaseIcon, BaseSpinner, BasePrice, BaseRating, BaseCheckbox, AccordionItem, NuxtLink }
config.global.stubs = { RouterLink: RouterLinkStub }
