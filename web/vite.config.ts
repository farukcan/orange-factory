import react from "@vitejs/plugin-react";
import {defineConfig} from "vite";

// Built into dist/web and served by the panel server (no dev server: the panel refuses requests
// from any origin but its own). Monaco (~4 MB with every language), the markdown preview and
// mermaid each load lazily, on first use.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  build: {outDir: "../dist/web", emptyOutDir: true, chunkSizeWarningLimit: 4500},
});
