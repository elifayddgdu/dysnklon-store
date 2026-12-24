import cors from 'cors'
import express, { type Express } from 'express'
import type { ApiSuccess } from '../../shared/types/index.js'
import type { ApiConfig } from './config.js'
import { errorHandler, notFoundHandler } from './middleware/error-handler.js'
import { requestLogger } from './middleware/request-logger.js'
import { bannersRouter } from './routes/banners.js'
import { brandsRouter } from './routes/brands.js'
import { campaignsRouter } from './routes/campaigns.js'
import { categoriesRouter } from './routes/categories.js'
import { productsRouter } from './routes/products.js'
import { searchRouter } from './routes/search.js'

export function createApp(config: Pick<ApiConfig, 'corsOrigins'> & { logRequests?: boolean }): Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: config.corsOrigins }))
  app.use(express.json({ limit: '100kb' }))
  if (config.logRequests) app.use(requestLogger)
  // Katalog verisi değişmez: tarayıcı ve SSR için kısa süreli önbellek
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'public, max-age=60')
    next()
  })

  app.get('/api/health', (_req, res) => {
    const body: ApiSuccess<{ status: 'ok'; time: string }> = {
      ok: true,
      data: { status: 'ok', time: new Date().toISOString() },
    }
    res.json(body)
  })

  app.use('/api/products', productsRouter)
  app.use('/api/categories', categoriesRouter)
  app.use('/api/brands', brandsRouter)
  app.use('/api/campaigns', campaignsRouter)
  app.use('/api/banners', bannersRouter)
  app.use('/api/search', searchRouter)

  app.use('/api', notFoundHandler)
  app.use(errorHandler)
  return app
}
