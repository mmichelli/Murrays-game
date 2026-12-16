import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// `base` is "/" for local dev/preview; the GitHub Pages build sets BASE_PATH
// to "./" (relative), so it works at a custom domain's root and under a
// project path alike.
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react()],
  server: { host: true },
  preview: { host: true },
  test: {
    environment: "node",
    include: ["test/**/*.test.js"],
  },
});
