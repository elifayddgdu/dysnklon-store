import { Router } from 'express'
import type { CampaignDetail, Product } from '../../../shared/types/index.js'
import { db } from '../lib/db.js'
import { notFound } from '../lib/http-error.js'
import { ok } from '../lib/respond.js'

export const campaignsRouter = Router()

/** GET /api/campaigns — aktif kampanyalar */
campaignsRouter.get('/', (_req, res) => {
  ok(res, db.campaigns.filter((c) => c.active))
})

/** GET /api/campaigns/:slug — kampanya + ürünleri + paket ürünleri */
campaignsRouter.get('/:slug', (req, res) => {
  const campaign = db.campaigns.find((c) => c.slug === req.params.slug && c.active)
  if (!campaign) throw notFound('Bu kampanya sona ermiş veya bulunamadı.')
  const products = campaign.productIds
    .map((id) => db.products.find((p) => p.id === id))
    .filter((p): p is Product => p !== undefined)
  const bundleProducts: Record<string, Product> = {}
  for (const b of campaign.bundles) {
    for (const id of b.productIds) {
      const p = db.products.find((x) => x.id === id)
      if (p) bundleProducts[id] = p
    }
  }
  const detail: CampaignDetail = { campaign, products, bundleProducts }
  ok(res, detail)
})
