import { createBLAKE3 } from "./frontend/node_modules/hash-wasm/dist/index.esm.js";
import fs from "fs";
import path from "path";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf"
};

async function main() {
  const distDir = path.resolve("frontend/dist");
  const hasher = await createBLAKE3();

  const manifest = {};
  const assets = [];

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const relative = "/" + path.relative(distDir, fullPath).split(path.sep).join("/");
        const ext = path.extname(entry.name).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        const base64 = fs.readFileSync(fullPath).toString("base64");
        const extWithoutDot = ext.substring(1);
        const hash = hasher.init().update(base64).update(extWithoutDot).digest("hex").slice(0, 32);

        manifest[relative] = hash;
        assets.push({
          key: hash,
          value: base64,
          metadata: { contentType },
          base64: true
        });
      }
    }
  }

  walk(distDir);

  fs.writeFileSync("manifest.json", JSON.stringify(manifest, null, 2));
  fs.writeFileSync("assets_payload.json", JSON.stringify(assets));

  console.log(`Processed ${Object.keys(manifest).length} assets.`);
  console.log("Manifest:", JSON.stringify(manifest, null, 2));
}

main().catch(console.error);
