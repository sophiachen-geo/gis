import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { host: "0.0.0.0", port: 5173, strictPort: true },
  build: {
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      input: {
        module: resolve(__dirname, "index.html"),
        galerie: resolve(__dirname, "galerie.html"),
      },
    },
  },
});
