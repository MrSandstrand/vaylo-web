import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Web build is served at getvaylo.io/app. For the iOS (Capacitor) build run with BASE=./
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE || "/app/",
  build: { outDir: process.env.OUT || "../app", emptyOutDir: true, assetsInlineLimit: 8192 },
});
