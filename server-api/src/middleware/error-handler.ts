import type { ErrorRequestHandler, RequestHandler } from 'express'
import type { ApiError } from '../../../shared/types/index.js'
import { HttpError } from '../lib/http-error.js'

export const notFoundHandler: RequestHandler = (_req, res) => {
  const body: ApiError = {
    ok: false,
    error: { code: 'NOT_FOUND', message: 'İstenen API adresi bulunamadı.' },
  }
  res.status(404).json(body)
}

// Express hata middleware'i 4 parametreyle tanınır; `_next` bilinçli olarak kullanılmıyor.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof HttpError) {
    const body: ApiError = { ok: false, error: { code: err.code, message: err.message } }
    res.status(err.status).json(body)
    return
  }
  console.error('[api] Beklenmeyen hata:', err)
  const body: ApiError = {
    ok: false,
    error: { code: 'INTERNAL', message: 'Sunucuda beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.' },
  }
  res.status(500).json(body)
}
