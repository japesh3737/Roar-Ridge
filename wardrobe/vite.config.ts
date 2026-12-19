import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const rawBase = process.env.VITE_BASE ?? "/";
const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

/** Prefix root-relative /assets/, /fonts/, and /favicon.svg URLs for subpath deploys and emit SPA 404.html. */
function subpathDeployPlugin(deployBase: string): Plugin {
  const prefix = deployBase.slice(0, -1); // e.g. "/Roar-Ridge"
  let outDir = "dist";
  return {
    name: "subpath-deploy",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    writeBundle() {
      const absOut = path.resolve(outDir);
      const indexHtml = path.join(absOut, "index.html");
      if (fs.existsSync(indexHtml)) {
        fs.copyFileSync(indexHtml, path.join(absOut, "404.html"));
      }
      if (!prefix) return;

      const rewriteFile = (full: string) => {
        const src = fs.readFileSync(full, "utf8");
        const next = src.replace(
          /(["'`(\s=])(\/(?:assets|fonts)\/|\/favicon\.svg)/g,
          (match, lead, target) => {
            if (target.startsWith(`${prefix}/`)) return match;
            return `${lead}${prefix}${target}`;
          },
        );
        if (next !== src) fs.writeFileSync(full, next, "utf8");
      };

      if (fs.existsSync(indexHtml)) rewriteFile(indexHtml);
      const fourOhFour = path.join(absOut, "404.html");
      if (fs.existsSync(fourOhFour)) rewriteFile(fourOhFour);
      const assetsDir = path.join(absOut, "assets");
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir, { withFileTypes: true })) {
          if (entry.isFile() && /\.(js|css)$/.test(entry.name)) {
            rewriteFile(path.join(assetsDir, entry.name));
          }
        }
      }
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), subpathDeployPlugin(base)],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: { port: 8001, strictPort: true },
  preview: { port: 8001, strictPort: true },
});
