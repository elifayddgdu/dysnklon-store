export interface ApiConfig {
  port: number
  corsOrigins: string[]
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const port = Number.parseInt(env.API_PORT ?? '4000', 10)
  const corsOrigins = (env.API_CORS_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
  return { port: Number.isNaN(port) ? 4000 : port, corsOrigins }
}
