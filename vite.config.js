import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// After the build, stamp the service worker (public/sw.js) with the list of
// files to keep on the device and a version derived from them, so every
// release gets a fresh cache and the app works offline after one visit.
function offlineManifest() {
  let outDir = "dist";
  const walk = (dir) => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  return {
    name: "offline-manifest",
    apply: "build",
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const sw = join(outDir, "sw.js");
      const files = walk(outDir).map((p) => relative(outDir, p).split("\\").join("/"))
        .filter((f) => f !== "sw.js" && f !== "og.png" && f !== "index.html").sort();
      const hash = createHash("sha256");
      for (const f of ["index.html", ...files]) hash.update(f).update(readFileSync(join(outDir, f)));
      const list = ["./", ...files.map((f) => "./" + f)];
      writeFileSync(sw, readFileSync(sw, "utf8")
        .replace('"__VERSION__"', JSON.stringify(hash.digest("hex").slice(0, 12)))
        .replace("__PRECACHE__", JSON.stringify(list)));
    },
  };
}

// `base` is "/" for local dev/preview; the GitHub Pages build sets BASE_PATH
// to "./" (relative), so it works at a custom domain's root and under a
// project path alike.
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [react(), offlineManifest()],
  server: { host: true },
  preview: { host: true },
  test: {
    environment: "node",
    include: ["test/**/*.test.js"],
  },
});
