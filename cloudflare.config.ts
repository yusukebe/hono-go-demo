import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "hono-go-demo",
    compatibilityDate: "2026-09-23",
    entrypoint: "./src/index.ts",
  },
});
