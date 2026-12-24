import request from 'supertest'
import { describe, expect, it } from 'vitest'
import type { Product } from '../../shared/types/index.js'
import { createApp } from '../src/app.js'

const app = createApp({ corsOrigins: ['http://localhost:3000'] })
const get = (url: string) => request(app).get(url)

describe('veri bütünlüğü', () => {
  it('en az 100 ürün, 10 kategori, 8 marka', async () => {
    const [p, c, b] = await Promise.all([get('/api/products?pageSize=1'), get('/api/categories'), get('/api/brands?kind=brand')])
    expect(p.body.pagination.total).toBeGreaterThanOrEqual(100)
    const catCount = c.body.data.reduce((n: number, x: { children: unknown[] }) => n + 1 + x.children.length, 0)
    expect(catCount).toBeGreaterThanOrEqual(10)
    expect(b.body.data.length).toBeGreaterThanOrEqual(8)
  })

  it('her ürünün kategorisi ve markası tanımlı, görseli yerel', async () => {
    const [p, c, b] = await Promise.all([get('/api/products?pageSize=48&page=1'), get('/api/categories'), get('/api/brands')])
    const all: Product[] = [...p.body.data]
    for (let page = 2; page <= p.body.pagination.totalPages; page++) all.push(...(await get(`/api/products?pageSize=48&page=${page}`)).body.data)
    const catSlugs = new Set(c.body.data.flatMap((x: { slug: string; children: { slug: string }[] }) => [x.slug, ...x.children.map((y) => y.slug)]))
    const brandSlugs = new Set(b.body.data.map((x: { slug: string }) => x.slug))
    for (const prod of all) {
      expect(catSlugs.has(prod.categorySlug)).toBe(true)
      expect(catSlugs.has(prod.subcategorySlug)).toBe(true)
      expect(brandSlugs.has(prod.brandSlug)).toBe(true)
      expect(prod.images.length).toBeGreaterThan(0)
      expect(prod.images.every((i) => i.src.startsWith('/images/'))).toBe(true)
      if (prod.salePrice !== null) expect(prod.salePrice).toBeLessThan(prod.price)
    }
  })
})

describe('GET /api/products', () => {
  it('sayfalama bilgisi döner', async () => {
    const res = await get('/api/products?page=2&pageSize=10')
    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(10)
    expect(res.body.pagination).toMatchObject({ page: 2, pageSize: 10, totalPages: Math.ceil(res.body.pagination.total / 10) })
  })

  it('kategori + fiyat filtresi ve fiyat sıralaması', async () => {
    const res = await get('/api/products?category=sac-bakimi&maxPrice=20000&sort=price-asc&pageSize=48')
    const items: Product[] = res.body.data
    expect(items.length).toBeGreaterThan(0)
    expect(items.every((p) => p.categorySlug === 'sac-bakimi' && (p.salePrice ?? p.price) <= 20000)).toBe(true)
    const prices = items.map((p) => p.salePrice ?? p.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('etiket filtresi: grup içinde VEYA, gruplar arası VE', async () => {
    const res = await get('/api/products?category=kablosuz-supurge&tags=sure:70,sure:60,teknoloji:isik&pageSize=48')
    const items: Product[] = res.body.data
    expect(items.length).toBeGreaterThan(0)
    for (const p of items) {
      expect(p.tags.includes('sure:70') || p.tags.includes('sure:60')).toBe(true)
      expect(p.tags).toContain('teknoloji:isik')
    }
    expect(res.body.facets['teknoloji:hepa']).toBeGreaterThan(0)
  })

  it('Türkçe karakter duyarsız arama', async () => {
    const res = await get('/api/products?q=supurge%20kablosuz&pageSize=5')
    expect(res.body.pagination.total).toBeGreaterThan(5)
  })

  it('stokta olanlar filtresi ve id listesi', async () => {
    const res = await get('/api/products?inStock=true&pageSize=48')
    expect((res.body.data as Product[]).every((p) => p.stock > 0)).toBe(true)
    const byIds = await get('/api/products?ids=vx-001,vx-002')
    expect((byIds.body.data as Product[]).map((p) => p.id).sort()).toEqual(['vx-001', 'vx-002'])
  })

  it('geçersiz parametrelerde Türkçe 400', async () => {
    for (const url of ['/api/products?sort=ucuz', '/api/products?page=0', '/api/products?pageSize=500', '/api/products?minPrice=10&maxPrice=5', '/api/products?inStock=evet']) {
      const res = await get(url)
      expect(res.status).toBe(400)
      expect(res.body.ok).toBe(false)
      expect(res.body.error.code).toBe('BAD_REQUEST')
    }
  })
})

describe('ürün uçları', () => {
  it('featured ve recommended', async () => {
    const f = await get('/api/products/featured?limit=4')
    expect(f.body.data).toHaveLength(4)
    expect((f.body.data as Product[]).every((p) => p.featured)).toBe(true)
    const r = await get('/api/products/recommended?productId=vx-001&limit=4')
    expect(r.body.data).toHaveLength(4)
    expect((r.body.data as Product[]).some((p) => p.id === 'vx-001')).toBe(false)
  })

  it('id veya slug ile detay, yoksa 404', async () => {
    const byId = await get('/api/products/vx-001')
    expect(byId.body.data.id).toBe('vx-001')
    const bySlug = await get(`/api/products/${byId.body.data.slug}`)
    expect(bySlug.body.data.id).toBe('vx-001')
    const missing = await get('/api/products/yok-boyle-urun')
    expect(missing.status).toBe(404)
    expect(missing.body.error.message).toMatch(/bulunamadı/)
  })

  it('ürün yorumları', async () => {
    const res = await get('/api/products/vx-001/reviews')
    expect(res.body.data.length).toBeGreaterThanOrEqual(3)
  })
})

describe('kategori, marka, kampanya, banner, arama', () => {
  it('kategori detayı üst/alt kategorileri içerir', async () => {
    const parent = await get('/api/categories/supurge')
    expect(parent.body.data.children.length).toBe(6)
    const child = await get('/api/categories/robot-supurge')
    expect(child.body.data.parent.slug).toBe('supurge')
    expect(child.body.data.category.filterGroups.length).toBeGreaterThan(0)
    expect((await get('/api/categories/yok')).status).toBe(404)
  })

  it('marka ve koleksiyon', async () => {
    expect((await get('/api/brands/cyclon')).body.data.kind).toBe('brand')
    const col = await get('/api/products?brand=hediye-koleksiyonu&pageSize=48')
    expect(col.body.pagination.total).toBeGreaterThan(0)
    expect((col.body.data as Product[]).every((p) => p.tags.includes('koleksiyon:hediye'))).toBe(true)
  })

  it('kampanya listesi ve detayı', async () => {
    const list = await get('/api/campaigns')
    expect(list.body.data.length).toBeGreaterThanOrEqual(4)
    const d = await get('/api/campaigns/birlikte-al')
    expect(d.body.data.campaign.bundles.length).toBeGreaterThan(0)
    const b = d.body.data.campaign.bundles[0]
    expect(Object.keys(d.body.data.bundleProducts)).toEqual(expect.arrayContaining(b.productIds))
  })

  it('banner yerleşimi doğrulanır', async () => {
    expect((await get('/api/banners?placement=home-hero')).body.data.length).toBeGreaterThan(0)
    expect((await get('/api/banners?placement=yanlis')).status).toBe(400)
  })

  it('arama ve öneriler', async () => {
    const s = await get('/api/search?q=hava')
    expect(s.body.data.products.length).toBeGreaterThan(0)
    expect(s.body.data.categories.length).toBeGreaterThan(0)
    expect((await get('/api/search')).status).toBe(400)
    const sug = await get('/api/search/suggestions?q=sac')
    expect(sug.body.data.suggestions.length).toBeGreaterThan(0)
    expect(sug.body.data.popular.length).toBeGreaterThan(0)
    const empty = await get('/api/search/suggestions')
    expect(empty.body.data.suggestions).toEqual([])
  })
})
