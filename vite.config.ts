/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const sellerNumberPattern = /^91[6-9]\d{9}$/;

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const sellerNumber = process.env.VITE_SELLER_WHATSAPP ?? env.VITE_SELLER_WHATSAPP ?? "";

  if (command === "build" && !sellerNumberPattern.test(sellerNumber)) {
    throw new Error(
      "VITE_SELLER_WHATSAPP is required for a build and must be an Indian mobile number in international digits-only format (91XXXXXXXXXX).",
    );
  }

  return {
    // GitHub Pages serves the site from /apon/, so the deploy workflow sets
    // VITE_BASE=/apon/. Local dev and root-hosted deploys keep "/".
    base: process.env.VITE_BASE ?? env.VITE_BASE ?? "/",
    plugins: [react()],
    define: {
      __SELLER_WHATSAPP__: JSON.stringify(sellerNumber),
    },
    test: {
      environment: "node",
      include: ["src/**/*.test.ts"],
    },
  };
});
