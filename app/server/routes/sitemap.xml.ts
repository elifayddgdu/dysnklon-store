import type { ApiSuccess, Campaign, CategoryWithChildren, Product } from '../../types'

/**
 * SEO site haritası. Katalog verisi Express API'den okunur (Nuxt sunucusu yalnızca XML üretir).
 */
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const base = getRequestURL(event).origin
  const api = <T>(path: string) => $fetch<ApiSuccess<T>>(path, { baseURL: config.apiBaseServer })

  const staticPaths = ['/', '/products', '/campaigns', '/about', '/faq', '/contact', '/privacy', '/returns', '/warranty', '/support']
  const urls: string[] = [...staticPaths]
  try {
    const [cats, campaigns] = await Promise.all([api<CategoryWithChildren[]>('/categories'), api<Campaign[]>('/campaigns')])
    for (const c of cats.data) {
      urls.push(`/category/${c.slug}`)
      for (const s of c.children) urls.push(`/category/${c.slug}/${s.slug}`)
    }
    for (const c of campaigns.data) urls.push(`/campaign/${c.slug}`)
    let page = 1
    let totalPages = 1
    do {
      const res = await api<Product[]>(`/products?pageSize=48&page=${page}`)
      for (const p of res.data) urls.push(`/product/${p.id}`)
      totalPages = res.pagination?.totalPages ?? 1
      page++
    } while (page <= totalPages)
  } catch {
    // API kapalıysa yalnızca statik sayfalar listelenir
  }

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const body = urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
})
