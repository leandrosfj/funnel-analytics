export default defineNuxtConfig({
  compatibilityDate: "2026-10-27",
  devtools: { enabled: false },
  telemetry: false,
  css: [
    "@vue-flow/core/dist/style.css",
    "@vue-flow/core/dist/theme-default.css",
    "~/assets/main.css",
  ],
  runtimeConfig: {
    databaseUrl: "",
    sessionSecret: "",
    metricsUrl: "",
    metricsKey: "",
    demoPassword: "",
    publicOrigin: "http://localhost:3001",
    secureCookies: false,
  },
  typescript: { strict: true },
  nitro: { preset: "node-server" },
  app: {
    head: {
      title: "Funnel Studio",
      htmlAttrs: { lang: "en" },
      meta: [
        {
          name: "description",
          content:
            "Independent visual funnel analytics demonstration with synthetic metrics.",
        },
      ],
    },
  },
});
