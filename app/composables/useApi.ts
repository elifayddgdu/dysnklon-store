import type { ApiResponse, ApiSuccess } from '~/types'

export type QueryValue = string | number | boolean | undefined | null | string[]
export type ApiQuery = Record<string, QueryValue>

/** API hatası: kullanıcıya gösterilebilir Türkçe mesaj + HTTP durum kodu */
export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiClientError'
  }
}

const NETWORK_MESSAGE = 'Sunucuya ulaşılamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.'

function cleanQuery(query: ApiQuery = {}): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) continue
    out[k] = Array.isArray(v) ? v.join(',') : String(v)
  }
  return out
}

function isApiResponse(body: unknown): body is ApiResponse<unknown> {
  return typeof body === 'object' && body !== null && 'ok' in body
}

/** Express API istemcisi. SSR'de sunucu adresini, tarayıcıda genel adresi kullanır. */
export function useApi() {
  const config = useRuntimeConfig()
  const baseURL = import.meta.server ? config.apiBaseServer : config.public.apiBase

  async function request<T>(path: string, query?: ApiQuery): Promise<ApiSuccess<T>> {
    try {
      const body = await $fetch<unknown>(path, { baseURL, query: cleanQuery(query) })
      if (!isApiResponse(body) || !body.ok) throw new ApiClientError('Beklenmeyen bir yanıt alındı.', 500)
      return body as ApiSuccess<T>
    } catch (err: unknown) {
      if (err instanceof ApiClientError) throw err
      const fetchErr = err as { data?: unknown; statusCode?: number }
      if (isApiResponse(fetchErr.data) && !fetchErr.data.ok) {
        throw new ApiClientError(fetchErr.data.error.message, fetchErr.statusCode ?? 500)
      }
      throw new ApiClientError(NETWORK_MESSAGE, fetchErr.statusCode ?? 0)
    }
  }

  return {
    /** Yalnızca `data` alanını döner */
    get: async <T>(path: string, query?: ApiQuery): Promise<T> => (await request<T>(path, query)).data,
    /** Sayfalama ve facet bilgisiyle tam zarfı döner */
    getEnvelope: request,
  }
}

/** useAsyncData hata nesnesinden Türkçe mesaj çıkarır */
export function errorMessage(err: unknown, fallback = 'Bir şeyler ters gitti. Lütfen tekrar deneyin.'): string {
  if (!err) return fallback
  if (err instanceof Error && err.message) return err.message
  const e = err as { data?: { message?: string }; message?: string }
  return e.data?.message ?? e.message ?? fallback
}

export function isNotFound(err: unknown): boolean {
  const e = err as { status?: number; statusCode?: number; cause?: { status?: number } }
  return e?.status === 404 || e?.statusCode === 404 || e?.cause?.status === 404
}
