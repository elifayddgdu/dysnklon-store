// Yalnızca arayüz katmanında kullanılan tipler (API/Firestore'a gitmez).
import type { ImageAsset } from '~/types'
import type { IconName } from '~/utils/icons'

export interface SelectOption {
  value: string
  label: string
}

export interface NavLink {
  label: string
  to: string
  external?: boolean
}

export interface MegaMenuColumn {
  heading: string
  links: NavLink[]
}

export interface NavItem {
  id: string
  label: string
  /** Kategori sayfasına giden ana bağlantı; verilmezse yalnızca alt menü açar */
  to?: string
  columns?: MegaMenuColumn[]
}

export interface FooterColumn {
  heading: string
  links: NavLink[]
}

export interface UspDef {
  id: 'shipping' | 'returns' | 'installments' | 'warranty'
  icon: IconName
  title: string
  linkLabel: string
  detail: string
}

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface CarouselTile {
  label: string
  to: string
  image: ImageAsset
}

export interface FaqItem {
  q: string
  a: string
}

export interface FaqGroup {
  id: string
  label: string
  title: string
  items: FaqItem[]
}
