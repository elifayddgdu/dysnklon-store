import type { Response } from 'express'
import type { ApiSuccess, Pagination } from '../../../shared/types/index.js'

export function ok<T>(res: Response, data: T, extra: { pagination?: Pagination; facets?: Record<string, number> } = {}): void {
  const body: ApiSuccess<T> = { ok: true, data, ...extra }
  res.json(body)
}
