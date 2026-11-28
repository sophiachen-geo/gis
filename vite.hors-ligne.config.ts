/** Version hors ligne : un seul fichier HTML (JS, CSS et polices intégrés), qui s’ouvre sans serveur ni réseau. */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "dist-hors-ligne",
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 5000,
    rollupOptions: { input: resolve(__dirname, "index.html"), output: { codeSplitting: false } },
  },
});
