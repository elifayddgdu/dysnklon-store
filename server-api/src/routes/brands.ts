import { Router } from 'express'
import { db } from '../lib/db.js'
import { notFound } from '../lib/http-error.js'
import { ok } from '../lib/respond.js'

export const brandsRouter = Router()

/** GET /api/brands — marka ve koleksiyonlar (?kind=brand|collection) */
brandsRouter.get('/', (req, res) => {
  const kind = req.query.kind
  ok(res, db.brands.filter((b) => (kind === 'brand' || kind === 'collection' ? b.kind === kind : true)))
})

/** GET /api/brands/:slug */
brandsRouter.get('/:slug', (req, res) => {
  const brand = db.brands.find((b) => b.slug === req.params.slug)
  if (!brand) throw notFound('Aradığınız marka veya koleksiyon bulunamadı.')
  ok(res, brand)
})
