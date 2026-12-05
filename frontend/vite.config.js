import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";

// Override with: DEV_PI_HOST=http://<your-pi-ip> npm run dev
const devPiHost = process.env.DEV_PI_HOST || "http://192.168.1.90";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: devPiHost,
        changeOrigin: true,
      },
      "/assets": {
        target: devPiHost,
        changeOrigin: true,
      },
    },
  },
  plugins: [TanStackRouterVite(), react()],
});
