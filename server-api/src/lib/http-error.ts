import type { ApiError } from '../../../shared/types/index.js'

type ErrorCode = ApiError['error']['code']

/** Route'larda fırlatılır; error-handler middleware'i Türkçe ApiError zarfına çevirir. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

export const notFound = (message = 'Aradığınız kayıt bulunamadı.'): HttpError =>
  new HttpError(404, 'NOT_FOUND', message)

export const badRequest = (message = 'İstek parametreleri geçersiz.'): HttpError =>
  new HttpError(400, 'BAD_REQUEST', message)
