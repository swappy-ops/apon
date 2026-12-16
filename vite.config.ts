/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [react()],
    // The Express server serves the built app from dist/ at the site root.
    // GitHub Pages serves a project site from /<repo>/, so the deploy workflow
    // sets VITE_BASE=/aponfinal/. Local dev and root-hosted deploys keep "/".
    base: process.env.VITE_BASE ?? env.VITE_BASE ?? "/",
    server: {
      // `npm run dev` proxies API calls to `npm run dev:server` on port 3000.
      proxy: { "/api": "http://localhost:3000" },
    },
    test: {
      environment: "node",
      include: ["src/**/*.test.ts"],
    },
  };
});
