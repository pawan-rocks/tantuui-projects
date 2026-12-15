import react from "@vitejs/plugin-react";
import tantuui from "@tantuui/tokens/vite";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/", // absolute asset paths: needed because pages load from deep URLs like /products/calendar
  plugins: [react(), tantuui()],
  resolve: { dedupe: ["react", "react-dom"] },
  server: { port: 5175 },
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: React and the calendar change less often than the app
        manualChunks: (id) => (id.includes("node_modules/@tantuui/calendar") ? "calendar" : id.includes("node_modules/react") ? "react" : undefined),
      },
    },
  },
});
