/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The Express server serves the built app from dist/ at the site root.
  base: "/",
  server: {
    // `npm run dev` proxies API calls to `npm run dev:server` on port 3000.
    proxy: { "/api": "http://localhost:3000" },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
