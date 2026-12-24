// Panodaki firebaseConfig metnini okuyup .env ve .firebaserc dosyalarını yazar.
// Anahtarlar yalnızca bu bilgisayarda kalır; ekrana basılmaz.
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const keys = {
  apiKey: 'API_KEY',
  authDomain: 'AUTH_DOMAIN',
  projectId: 'PROJECT_ID',
  storageBucket: 'STORAGE_BUCKET',
  messagingSenderId: 'MESSAGING_SENDER_ID',
  appId: 'APP_ID',
}

// Test için dosya yolu verilebilir; normalde Windows panosu okunur.
const text = process.argv[2]
  ? readFileSync(process.argv[2], 'utf8')
  : execSync('powershell -NoProfile -Command "Get-Clipboard -Raw"', { encoding: 'utf8' })

const values = {}
for (const key of Object.keys(keys)) {
  const match = text.match(new RegExp(`\\b${key}\\s*:\\s*["']([^"']+)["']`))
  if (match) values[key] = match[1]
}

const missing = Object.keys(keys).filter((key) => !values[key])
if (missing.length) {
  console.error(`Panoda Firebase ayarlari bulunamadi (eksik: ${missing.join(', ')}).`)
  console.error('Firebase sayfasinda kod kutusunun kopyala simgesine basip tekrar calistirin.')
  process.exit(1)
}

let env = readFileSync(existsSync('.env') ? '.env' : '.env.example', 'utf8')
for (const [key, suffix] of Object.entries(keys)) {
  const line = `NUXT_PUBLIC_FIREBASE_${suffix}=${values[key]}`
  const pattern = new RegExp(`^NUXT_PUBLIC_FIREBASE_${suffix}=[^\\r\\n]*`, 'm')
  env = pattern.test(env) ? env.replace(pattern, () => line) : `${env}\n${line}`
}
writeFileSync('.env', env)
writeFileSync('.firebaserc', `${JSON.stringify({ projects: { default: values.projectId } }, null, 2)}\n`)
console.log(`Tamam: .env ve .firebaserc yazildi (proje: ${values.projectId}).`)
