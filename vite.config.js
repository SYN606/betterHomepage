import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [solid(), tailwindcss()],

  // Important for extension relative paths
  base: "./",

  optimizeDeps: {
    esbuildOptions: {
      jsx: "preserve",
    },
    rolldownOptions: {
      transform: {
        jsx: "preserve",
      },
    },
  },

  build: {
    outDir: "extension",
    emptyOutDir: true,
    modulePreload: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
  },
});
