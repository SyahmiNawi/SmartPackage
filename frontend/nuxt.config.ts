export default defineNuxtConfig({
  ssr: false,
  modules: ['@nuxtjs/tailwindcss'],
  runtimeConfig: {
    public: {
      apiBase: process.env.API_BASE || 'http://localhost:3001/api',
    },
  },
  components: [
    { path: '~/components', pathPrefix: false },
  ],
  devtools: { enabled: false },
});
