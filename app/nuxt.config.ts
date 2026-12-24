import { fileURLToPath } from 'node:url'

const sharedDir = fileURLToPath(new URL('../shared', import.meta.url))

// Kullanıcıya özel sayfalar: yalnızca istemcide render edilir (CSR).
const csr = { ssr: false } as const
// Katalog sayfaları: her istekte sunucuda render edilir (SSR).
const ssr = { ssr: true } as const
// Statik içerik: derleme sırasında üretilir (SSG).
const ssg = { prerender: true } as const

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },

  modules: ['@pinia/nuxt', '@nuxt/eslint'],

  // Atomic Design klasörleri; bileşenler önek olmadan adıyla çağrılır (<BaseButton>, <AppHeader>).
  components: [
    { path: '~/components/atoms', pathPrefix: false },
    { path: '~/components/molecules', pathPrefix: false },
    { path: '~/components/organisms', pathPrefix: false },
  ],

  alias: {
    '@shared': sharedDir,
  },

  css: [
    '@fontsource/jost/300.css',
    '@fontsource/jost/400.css',
    '@fontsource/jost/500.css',
    '@fontsource/jost/600.css',
    '~/assets/css/tokens.css',
    '~/assets/css/base.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      titleTemplate: '%s | DYSNKLON',
      meta: [
        { name: 'description', content: 'DYSNKLON — ev teknolojileri: süpürge, saç bakımı, hava temizleyici ve aydınlatma.' },
        { name: 'theme-color', content: '#000000' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=2' }],
    },
  },

  runtimeConfig: {
    // Sunucu tarafı (SSR) API adresi – container/ağ içi adres olabilir.
    apiBaseServer: 'http://localhost:4000/api',
    public: {
      apiBase: 'http://localhost:4000/api',
      firebase: {
        apiKey: '',
        authDomain: '',
        projectId: '',
        storageBucket: '',
        messagingSenderId: '',
        appId: '',
      },
      useFirebaseEmulators: false,
    },
  },

  routeRules: {
    // SSR
    '/': ssr,
    '/products': ssr,
    '/category/**': ssr,
    '/product/**': ssr,
    '/search': ssr,
    '/campaigns': ssr,
    '/campaign/**': ssr,
    '/brand/**': ssr,
    // SSG
    '/about': ssg,
    '/faq': ssg,
    '/contact': ssg,
    '/privacy': ssg,
    '/returns': ssg,
    '/warranty': ssg,
    '/support': ssg,
    // CSR
    '/cart/**': csr,
    '/cart': csr,
    '/checkout/**': csr,
    '/checkout': csr,
    '/account/**': csr,
    '/account': csr,
    '/login': csr,
    '/register': csr,
    '/forgot-password': csr,
    '/order-tracking': csr,
  },

  typescript: {
    strict: true,
    typeCheck: false, // `npm run typecheck` ile ayrıca çalıştırılır
    tsConfig: {
      compilerOptions: {
        noImplicitAny: true,
        noImplicitOverride: true,
        noFallthroughCasesInSwitch: true,
      },
      include: ['../../shared/**/*'],
    },
  },

  eslint: {
    config: { stylistic: false },
  },

  nitro: {
    prerender: { failOnError: true },
  },
})
