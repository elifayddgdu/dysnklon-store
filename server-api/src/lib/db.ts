import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Banner, Brand, Campaign, Category, Product, Review } from '../../../shared/types/index.js'

/**
 * Yerel JSON "veritabanı". Dosyalar başlangıçta bir kez okunur ve bellekte tutulur.
 * Derlenmiş çıktıda (dist) da kaynak data klasörü kullanılır.
 */
const here = dirname(fileURLToPath(import.meta.url))
const candidates = [join(here, '../data'), join(here, '../../../../src/data')]

function load<T>(name: string): T[] {
  for (const dir of candidates) {
    try {
      const parsed: unknown = JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'))
      if (!Array.isArray(parsed)) throw new Error(`${name}.json bir dizi değil`)
      return parsed as T[]
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err
    }
  }
  throw new Error(`${name}.json bulunamadı`)
}

export interface PopularSearch {
  label: string
  href: string
}

export const db = {
  products: load<Product>('products'),
  categories: load<Category>('categories'),
  brands: load<Brand>('brands'),
  campaigns: load<Campaign>('campaigns'),
  banners: load<Banner>('banners'),
  reviews: load<Review>('reviews'),
  popularSearches: load<PopularSearch>('popular-searches'),
}

export function findProduct(idOrSlug: string): Product | undefined {
  return db.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug)
}
