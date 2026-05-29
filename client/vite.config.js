import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    proxy: {
      // so the browser can just call /api/scorev2 without cors headaches
      "/api": "http://localhost:5176",
      "/health": "http://localhost:5176"
    }
  }
});

