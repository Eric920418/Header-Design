import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { listStaticAssetPaths } from './server/cms/static-assets.mjs'

export default defineNuxtConfig({
  compatibilityDate: '2026-08-11',
  devtools: { enabled: true },
  ssr: true,
  routeRules: {
    '/sitemap': { redirect: { to: '/#footer-navigation', statusCode: 301 } },
  },
  // `nuxt build` 會重建預設 `.nuxt`；與 dev 共用時會讓執行中的 Vite
  // 暫時失去 `#app-manifest`。開發模式使用獨立目錄，兩種程序可安全並存。
  buildDir: process.env.NODE_ENV === 'development' ? '.nuxt-dev' : '.nuxt',
  dir: {
    public: '../public',
  },
  css: ['~/assets/css/main.css'],
  devServer: {
    port: 3000,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-Hant' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#CAA05C' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400&family=Cal+Sans&family=Golos+Text:wght@400..900&family=Libre+Baskerville:wght@400;700&family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@400;500;600&display=swap',
        },
      ],
    },
  },
  runtimeConfig: {
    designDb: {
      server: '', port: 14333, database: '', user: '', password: '',
      encrypt: true, trustServerCertificate: false,
    },
    previewPassword: '520VANLAN',
    public: {
      googleMapsApiKey: '',
      franchiseApplicationEndpoint: '',
      builderAppointmentEndpoint: '',
      sakuraProductEndpoint: '',
    },
  },
  vite: {
    // Nuxt 3.21 的 config schema 仍引用 Vite 6 型別，但 builder 實際使用 Vite 7。
    // 僅在外掛邊界消除兩份同名型別的 package-identity 衝突。
    plugins: [tailwindcss()] as any,
  },
  typescript: {
    typeCheck: true,
    strict: true,
  },
  nitro: {
    hooks: {
      'build:before'(nitro) {
        const publicDir = nitro.options.dev
          ? fileURLToPath(new URL('../public/', import.meta.url))
          : nitro.options.output.publicDir
        // Nitro loads the virtual module after Nuxt copies the public files.
        nitro.options.virtual['#cms-static-assets'] = async () => {
          const paths = await listStaticAssetPaths(publicDir)
          return `const paths = new Set(${JSON.stringify(paths)}); export const loadStaticAssetPaths = () => paths;`
        }
      },
    },
    // 文件導覽須取得目前版本，避免 CMS 與預覽持續使用已失效的程式檔。
    vercel: { skewProtection: false },
    // 共用純 JS 驗證必須內嵌，避免 dev external 相對路徑指向工作區外。
    externals: { inline: [/shared\/franchise-form\.mjs$/, /shared\/cms\/.*\.mjs$/] },
    // Nuxt 位於 workspace 子目錄；Vercel 的 Build Output API 必須落在 Repository 根目錄。
    // 否則 Nitro 會寫進 nuxt-site/.vercel/output，Vercel 只看到根目錄舊 Vite 的 dist 預設。
    output: process.env.VERCEL ? { dir: '../.vercel/output' } : undefined,
  },
})
