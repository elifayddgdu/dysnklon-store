import { createApp } from './app.js'
import { loadConfig } from './config.js'

const config = loadConfig()
const app = createApp({ ...config, logRequests: process.env.NODE_ENV !== 'test' })

app.listen(config.port, () => {
  console.log(`[api] http://localhost:${config.port}/api hazır`)
})
