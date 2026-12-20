import vinext from "vinext";
import { defineConfig } from "vite";

// Alchemy's `Website.Vinext` resource injects the Cloudflare Vite plugin, so this config only registers vinext.
export default defineConfig({
  server: {
    port: 3000,
    strictPort: true,
  },
  plugins: [vinext()],
  optimizeDeps: {
    include: ["prop-types", "react-is"],
    exclude: ["zod"],
  },
});
