import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const app = createApp({ corsOrigins: ['http://localhost:3000'] })

describe('API iskeleti', () => {
  it('GET /api/health → ok', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
    expect(res.body.data.status).toBe('ok')
  })

  it('bilinmeyen adres Türkçe 404 zarfı döner', async () => {
    const res = await request(app).get('/api/yok')
    expect(res.status).toBe(404)
    expect(res.body).toEqual({
      ok: false,
      error: { code: 'NOT_FOUND', message: 'İstenen API adresi bulunamadı.' },
    })
  })
})
