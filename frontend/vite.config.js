import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import dts from "vite-plugin-dts";
// https://vitejs.dev/config/
export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: "http://192.168.1.90",
        changeOrigin: true,
      },
      "/assets": {
        target: "http://192.168.1.90",
        changeOrigin: true,
      },
    },
  },
  plugins: [TanStackRouterVite(), react(), dts()],
});
