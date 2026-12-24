import type { FilterOptions, Pagination, Product, SortOption } from '../../../shared/types/index.js'
import { db } from './db.js'
import { badRequest } from './http-error.js'
import { matchesAll } from './text.js'

const SORTS: readonly SortOption[] = ['newest', 'price-asc', 'price-desc', 'rating', 'popular']
export const MAX_PAGE_SIZE = 48

type RawQuery = Record<string, unknown>

function str(q: RawQuery, key: string): string | undefined {
  const v = q[key]
  if (v === undefined) return undefined
  if (typeof v !== 'string') throw badRequest(`"${key}" parametresi tek bir değer olmalıdır.`)
  const t = v.trim()
  return t === '' ? undefined : t
}

function num(q: RawQuery, key: string, { min = 0, max = Number.MAX_SAFE_INTEGER, int = false } = {}): number | undefined {
  const v = str(q, key)
  if (v === undefined) return undefined
  const n = Number(v)
  if (!Number.isFinite(n) || n < min || n > max || (int && !Number.isInteger(n))) {
    throw badRequest(`"${key}" parametresi ${min}–${max} aralığında bir sayı olmalıdır.`)
  }
  return n
}

function bool(q: RawQuery, key: string): boolean | undefined {
  const v = str(q, key)
  if (v === undefined) return undefined
  if (v === 'true' || v === '1') return true
  if (v === 'false' || v === '0') return false
  throw badRequest(`"${key}" parametresi true veya false olmalıdır.`)
}

function list(q: RawQuery, key: string): string[] | undefined {
  const v = str(q, key)
  return v ? v.split(',').map((s) => s.trim()).filter(Boolean) : undefined
}

export interface ParsedQuery extends FilterOptions {
  page: number
  pageSize: number
  ids?: string[]
}

/** Sorgu parametrelerini doğrular; geçersiz değerde Türkçe 400 hatası fırlatır. */
export function parseProductQuery(q: RawQuery): ParsedQuery {
  const sort = str(q, 'sort')
  if (sort !== undefined && !SORTS.includes(sort as SortOption)) {
    throw badRequest(`"sort" parametresi şunlardan biri olmalıdır: ${SORTS.join(', ')}.`)
  }
  const minPrice = num(q, 'minPrice')
  const maxPrice = num(q, 'maxPrice')
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw badRequest('En düşük fiyat, en yüksek fiyattan büyük olamaz.')
  }
  const parsed: ParsedQuery = {
    page: num(q, 'page', { min: 1, max: 1000, int: true }) ?? 1,
    pageSize: num(q, 'pageSize', { min: 1, max: MAX_PAGE_SIZE, int: true }) ?? 12,
  }
  const assign = <K extends keyof ParsedQuery>(k: K, v: ParsedQuery[K] | undefined): void => {
    if (v !== undefined) parsed[k] = v
  }
  assign('q', str(q, 'q'))
  assign('category', str(q, 'category'))
  assign('subcategory', str(q, 'subcategory'))
  assign('brand', str(q, 'brand'))
  assign('minPrice', minPrice)
  assign('maxPrice', maxPrice)
  assign('inStock', bool(q, 'inStock'))
  assign('featured', bool(q, 'featured'))
  assign('tags', list(q, 'tags'))
  assign('colors', list(q, 'colors'))
  assign('sort', sort as SortOption | undefined)
  assign('ids', list(q, 'ids'))
  return parsed
}

export function effectivePrice(p: Product): number {
  return p.salePrice ?? p.price
}

function searchText(p: Product): string {
  const cat = db.categories.find((c) => c.slug === p.subcategorySlug)?.name ?? ''
  const parent = db.categories.find((c) => c.slug === p.categorySlug)?.name ?? ''
  const brand = db.brands.find((b) => b.slug === p.brandSlug)?.name ?? ''
  return `${p.name} ${p.model} ${p.shortDescription} ${cat} ${parent} ${brand} ${p.code}`
}

/** Etiket filtreleri: aynı grup içinde VEYA, gruplar arasında VE. */
function matchesTags(p: Product, tags: string[]): boolean {
  const groups = new Map<string, string[]>()
  for (const t of tags) {
    const g = t.split(':')[0] ?? t
    groups.set(g, [...(groups.get(g) ?? []), t])
  }
  return [...groups.values()].every((alts) => alts.some((t) => p.tags.includes(t)))
}

/** Filtreleri uygular (sıralama/sayfalama hariç). `skipTags` facet hesabı için kullanılır. */
export function filterProducts(query: FilterOptions & { ids?: string[] }, skipTags = false): Product[] {
  const brand = query.brand ? db.brands.find((b) => b.slug === query.brand) : undefined
  return db.products.filter((p) => {
    if (query.ids && !query.ids.includes(p.id)) return false
    if (query.category && p.categorySlug !== query.category && p.subcategorySlug !== query.category) return false
    // 'liste:<slug>' etiketi ürünü ikinci bir alt kategori sayfasında da gösterir
    if (query.subcategory && p.subcategorySlug !== query.subcategory && !p.tags.includes(`liste:${query.subcategory}`)) return false
    if (brand) {
      if (brand.kind === 'collection') {
        if (!brand.productTag || !p.tags.includes(brand.productTag)) return false
      } else if (p.brandSlug !== brand.slug) return false
    } else if (query.brand) return false
    if (query.minPrice !== undefined && effectivePrice(p) < query.minPrice) return false
    if (query.maxPrice !== undefined && effectivePrice(p) > query.maxPrice) return false
    if (query.inStock && p.stock <= 0) return false
    if (query.featured !== undefined && p.featured !== query.featured) return false
    if (query.colors && !query.colors.some((c) => p.colors.includes(c) && p.color === c)) return false
    if (!skipTags && query.tags?.length && !matchesTags(p, query.tags)) return false
    if (query.q && !matchesAll(searchText(p), query.q)) return false
    return true
  })
}

export function sortProducts(items: Product[], sort: SortOption = 'newest'): Product[] {
  const copy = [...items]
  const cmp: Record<SortOption, (a: Product, b: Product) => number> = {
    newest: (a, b) => Number(b.isNew) - Number(a.isNew) || b.createdAt.localeCompare(a.createdAt),
    'price-asc': (a, b) => effectivePrice(a) - effectivePrice(b),
    'price-desc': (a, b) => effectivePrice(b) - effectivePrice(a),
    rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    popular: (a, b) => b.reviewCount - a.reviewCount,
  }
  return copy.sort((a, b) => cmp[sort](a, b) || a.id.localeCompare(b.id))
}

export function paginate<T>(items: T[], page: number, pageSize: number): { items: T[]; pagination: Pagination } {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = (page - 1) * pageSize
  return { items: items.slice(start, start + pageSize), pagination: { page, pageSize, total, totalPages } }
}

/** Etiket ve renk sayıları (etiket filtresi uygulanmadan, diğer filtrelerle) */
export function facets(items: Product[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const p of items) {
    for (const t of p.tags) out[t] = (out[t] ?? 0) + 1
    out[`color:${p.color}`] = (out[`color:${p.color}`] ?? 0) + 1
  }
  return out
}
