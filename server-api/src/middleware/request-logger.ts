import type { RequestHandler } from 'express'

/** Basit istek günlüğü: yöntem, adres, durum kodu ve süre */
export const requestLogger: RequestHandler = (req, res, next) => {
  const start = performance.now()
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(1)
    console.log(`[api] ${req.method} ${req.originalUrl} → ${res.statusCode} (${ms} ms)`)
  })
  next()
}
