// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  /** Nuxt 4.4.4 + ssr:false: ป้องกัน "Vite Node IPC socket path not configured" ใน dev */
  experimental: {
    viteEnvironmentApi: true,
  },
  ssr: false,
  devServer: {
    port: 3002,
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000',
    },
  },
})
