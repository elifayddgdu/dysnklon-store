import { Router } from 'express'
import type { Product, Review } from '../../../shared/types/index.js'
import { db, findProduct } from '../lib/db.js'
import { badRequest, notFound } from '../lib/http-error.js'
import { facets, filterProducts, paginate, parseProductQuery, sortProducts } from '../lib/query.js'
import { ok } from '../lib/respond.js'

export const productsRouter = Router()

function limitParam(raw: unknown, fallback: number): number {
  if (raw === undefined) return fallback
  const n = Number(raw)
  if (!Number.isInteger(n) || n < 1 || n > 24) throw badRequest('"limit" parametresi 1–24 arasında bir tam sayı olmalıdır.')
  return n
}

/** GET /api/products — arama, filtreleme, sıralama, sayfalama */
productsRouter.get('/', (req, res) => {
  const query = parseProductQuery(req.query)
  const base = filterProducts(query, true)
  const filtered = query.tags?.length ? filterProducts(query) : base
  const { items, pagination } = paginate(sortProducts(filtered, query.sort), query.page, query.pageSize)
  ok<Product[]>(res, items, { pagination, facets: facets(base) })
})

/** GET /api/products/featured — öne çıkan ürünler */
productsRouter.get('/featured', (req, res) => {
  const limit = limitParam(req.query.limit, 8)
  const items = sortProducts(db.products.filter((p) => p.featured && p.stock > 0), 'popular').slice(0, limit)
  ok(res, items)
})

/** GET /api/products/recommended — benzer ürünler (productId verilirse aynı alt kategori → aynı kategori) */
productsRouter.get('/recommended', (req, res) => {
  const limit = limitParam(req.query.limit, 4)
  const id = typeof req.query.productId === 'string' ? req.query.productId : undefined
  let items: Product[]
  if (id) {
    const p = findProduct(id)
    if (!p) throw notFound('Öneri için belirtilen ürün bulunamadı.')
    const sameModel = new Set([p.id, ...(p.variants ?? []).map((v) => v.productId)])
    const sameSub = db.products.filter((x) => x.subcategorySlug === p.subcategorySlug && !sameModel.has(x.id))
    const sameCat = db.products.filter((x) => x.categorySlug === p.categorySlug && x.subcategorySlug !== p.subcategorySlug)
    items = [...sortProducts(sameSub, 'rating'), ...sortProducts(sameCat, 'rating')]
  } else {
    items = sortProducts(db.products, 'rating')
  }
  ok(res, items.filter((x) => x.stock > 0).slice(0, limit))
})

/** GET /api/products/:id — id veya slug ile ürün detayı */
productsRouter.get('/:id', (req, res) => {
  const p = findProduct(req.params.id)
  if (!p) throw notFound('Aradığınız ürün bulunamadı veya satıştan kaldırılmış olabilir.')
  ok(res, p)
})

/** GET /api/products/:id/reviews — örnek (kurgusal) müşteri yorumları */
productsRouter.get('/:id/reviews', (req, res) => {
  const p = findProduct(req.params.id)
  if (!p) throw notFound('Ürün bulunamadı.')
  const items: Review[] = db.reviews.filter((r) => r.productId === p.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  ok(res, items)
})
