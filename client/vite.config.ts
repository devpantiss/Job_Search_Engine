import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { port: 5175 },
  build: {
    rollupOptions: {
      output: {
        // Animation libraries in their own cached chunk.
        manualChunks: { motion: ["framer-motion", "gsap", "lenis"] },
      },
    },
  },
});
