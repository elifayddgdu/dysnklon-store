import { Router } from 'express'
import type { BannerPlacement } from '../../../shared/types/index.js'
import { db } from '../lib/db.js'
import { badRequest } from '../lib/http-error.js'
import { ok } from '../lib/respond.js'

export const bannersRouter = Router()
const PLACEMENTS: readonly BannerPlacement[] = ['home-hero', 'home-featured', 'home-discover', 'category-hero', 'promo-band']

/** GET /api/banners?placement=home-hero */
bannersRouter.get('/', (req, res) => {
  const placement = req.query.placement
  if (placement !== undefined && !PLACEMENTS.includes(placement as BannerPlacement)) {
    throw badRequest(`"placement" şunlardan biri olmalıdır: ${PLACEMENTS.join(', ')}.`)
  }
  ok(res, db.banners.filter((b) => !placement || b.placement === placement).sort((a, b) => a.order - b.order))
})
