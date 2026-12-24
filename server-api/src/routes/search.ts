import { Router } from 'express'
import type { SearchResults, SearchSuggestion, SearchSuggestionsResponse } from '../../../shared/types/index.js'
import { db } from '../lib/db.js'
import { badRequest } from '../lib/http-error.js'
import { effectivePrice, facets, filterProducts, paginate, parseProductQuery, sortProducts } from '../lib/query.js'
import { ok } from '../lib/respond.js'
import { matchesAll } from '../lib/text.js'

export const searchRouter = Router()

/** GET /api/search?q= — ürün ve kategori araması (sayfalı) */
searchRouter.get('/', (req, res) => {
  const query = parseProductQuery(req.query)
  if (!query.q) throw badRequest('Arama yapmak için bir kelime girin.')
  const base = filterProducts(query, true)
  const products = query.tags?.length ? filterProducts(query) : base
  const { items, pagination } = paginate(sortProducts(products, query.sort ?? 'popular'), query.page, query.pageSize)
  const q = query.q
  const data: SearchResults = {
    products: items,
    categories: db.categories.filter((c) => matchesAll(`${c.name} ${c.description}`, q)).slice(0, 6),
  }
  ok(res, data, { pagination, facets: facets(base) })
})

/** GET /api/search/suggestions?q= — canlı arama önerileri (boşsa yalnızca en çok arananlar) */
searchRouter.get('/suggestions', (req, res) => {
  const raw = req.query.q
  if (raw !== undefined && typeof raw !== 'string') throw badRequest('"q" parametresi tek bir değer olmalıdır.')
  const q = (raw ?? '').trim()
  const suggestions: SearchSuggestion[] = []
  if (q.length >= 2) {
    for (const c of db.categories.filter((c) => matchesAll(c.name, q)).slice(0, 3)) {
      suggestions.push({ type: 'category', label: c.name, href: c.parentSlug ? `/category/${c.parentSlug}/${c.slug}` : `/category/${c.slug}` })
    }
    for (const p of sortProducts(filterProducts({ q }), 'popular').slice(0, 6)) {
      const image = p.images[0]
      suggestions.push({ type: 'product', label: p.name, href: `/product/${p.id}`, price: effectivePrice(p), ...(image ? { image } : {}) })
    }
  }
  const data: SearchSuggestionsResponse = { suggestions, popular: db.popularSearches }
  ok(res, data)
})
