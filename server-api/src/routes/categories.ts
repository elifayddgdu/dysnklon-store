import { Router } from 'express'
import type { CategoryDetail, CategoryWithChildren } from '../../../shared/types/index.js'
import { db } from '../lib/db.js'
import { notFound } from '../lib/http-error.js'
import { ok } from '../lib/respond.js'

export const categoriesRouter = Router()

const byOrder = <T extends { order: number }>(a: T, b: T): number => a.order - b.order

/** GET /api/categories — kategori ağacı (üst kategoriler + alt kategorileri) */
categoriesRouter.get('/', (_req, res) => {
  const tree: CategoryWithChildren[] = db.categories
    .filter((c) => c.parentSlug === null)
    .sort(byOrder)
    .map((c) => ({ ...c, children: db.categories.filter((s) => s.parentSlug === c.slug).sort(byOrder) }))
  ok(res, tree)
})

/** GET /api/categories/:slug — kategori, üst kategorisi ve alt kategorileri */
categoriesRouter.get('/:slug', (req, res) => {
  const category = db.categories.find((c) => c.slug === req.params.slug)
  if (!category) throw notFound('Aradığınız kategori bulunamadı.')
  const detail: CategoryDetail = {
    category,
    parent: category.parentSlug ? (db.categories.find((c) => c.slug === category.parentSlug) ?? null) : null,
    children: db.categories.filter((c) => c.parentSlug === category.slug).sort(byOrder),
  }
  ok(res, detail)
})
