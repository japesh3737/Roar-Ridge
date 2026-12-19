// One-off asset pipeline (ARCHITECTURE §11, docs/ASSETS_TODO.md).
// 1. Fetches the stock photos the original build hot-linked into .asset-masters/ (git-ignored, not served).
// 2. Encodes every image under public/assets to <role>-<width>.{avif,webp} at 480 / 960 / 1600.
// Needs ffmpeg with libsvtav1 and libwebp on PATH. Re-running skips files that already exist.
//   node scripts/fetch-assets.mjs            fetch + encode
//   node scripts/fetch-assets.mjs --encode   encode only (no network)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const MASTERS = join(root, ".asset-masters");
const ASSETS = join(root, "public", "assets");
const WIDTHS = [480, 960, 1600];
/** ARCHITECTURE §12.2: any single content image ≤ 250 KB. Quality steps down until a file fits. */
const MAX_BYTES = 250 * 1024;
const AVIF_CRF = [34, 38, 42, 46];
const WEBP_Q = [78, 70, 62, 54, 46, 38];

/** The ten photos the original build (8376c0e) loaded from images.unsplash.com. Temporary stock. */
export const ORIGINALS = [
  { photo: "1539109136881-3be0616acf4b", out: "editorial/stripe-winter", role: "editorial" },
  { photo: "1515886657613-9f3515b0c78f", out: "editorial/moraine-studio", role: "editorial" },
  { photo: "1529139574466-a303027c1d8b", out: "editorial/nocturne", role: "editorial" },
  { photo: "1551028719-00167b16eac5", out: "editorial/heritage", role: "editorial" },
  { photo: "1552374196-1ab2a1c593e8", out: "editorial/drop-04", role: "editorial" },
  { photo: "1509631179647-0177331693ae", out: "editorial/knit", role: "editorial" },
  { photo: "1556821840-3a63f95609a7", out: "products/fl-khangri-hoodie", role: "lookbook" },
  { photo: "1521369909029-2afed882baee", out: "products/fl-storm-cap", role: "lookbook" },
  { photo: "1544022613-e87ca75a784a", out: "products/gl-annapurna-parka", role: "lookbook" },
  // Shows a third-party monogram (CLAUDE.md: no real brand logos). Master kept locally; never encoded into public/.
  { photo: "1548036328-c9fa89d128fa", out: "products/sa-summit-trunk", role: "product", skip: "third-party logo" },
];

/** Premium detail crops for the technical view (F25): the centre of the product photo, enlarged. */
const DETAIL_CROPS = ["rl-the-stripe-coat", "rl-alpine-mohair-crew", "rl-scree-jersey", "rl-cornice-hoodie"];

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });

/** Encodes at the first quality step that fits MAX_BYTES (last step wins if none does). Existing files that fit are kept. */
function fit(out, steps, args) {
  if (existsSync(out) && statSync(out).size <= MAX_BYTES) return;
  for (const step of steps) {
    ff(args(step));
    if (statSync(out).size <= MAX_BYTES) return;
  }
  console.warn("over budget at lowest quality:", out, statSync(out).size);
}

/** Writes <dir>/<role>-<w>.{avif,webp} from one source, 4:5 portrait, never upscaled past the source. */
function encode(src, dir, role, crop = "") {
  mkdirSync(dir, { recursive: true });
  for (const w of WIDTHS) {
    const h = Math.round((w * 5) / 4);
    const vf = `${crop}scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`;
    const avif = join(dir, `${role}-${w}.avif`);
    const webp = join(dir, `${role}-${w}.webp`);
    fit(avif, AVIF_CRF, (crf) => ["-i", src, "-vf", vf, "-c:v", "libsvtav1", "-crf", String(crf), "-preset", "6", "-still-picture", "1", "-frames:v", "1", avif]);
    fit(webp, WEBP_Q, (q) => ["-i", src, "-vf", vf, "-c:v", "libwebp", "-quality", String(q), "-frames:v", "1", webp]);
  }
}

async function fetchOriginals() {
  for (const { photo, out } of ORIGINALS) {
    const file = join(MASTERS, `${out.replaceAll("/", "__")}.jpg`);
    if (existsSync(file)) continue;
    const url = `https://images.unsplash.com/photo-${photo}?fm=jpg&q=90&w=1600&h=2000&fit=crop&crop=entropy`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    mkdirSync(MASTERS, { recursive: true });
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    console.log("fetched", out);
  }
}

function encodeAll() {
  for (const { out, role, skip } of ORIGINALS) {
    if (skip) continue;
    const master = join(MASTERS, `${out.replaceAll("/", "__")}.jpg`);
    if (existsSync(master)) encode(master, join(ASSETS, out), role);
    else console.warn("missing master (run without --encode):", out);
  }
  // AVIF beside the existing WebP product photos; the 1600 px WebP is the largest source in the repo.
  for (const id of readdirSync(join(ASSETS, "products"))) {
    const served = join(ASSETS, "products", id, "product-1600.webp");
    const src = join(MASTERS, `products__${id}__product.webp`);
    // Snapshot the served file once, so re-encoding never reads the file it is overwriting.
    if (!existsSync(src)) {
      if (!existsSync(served)) continue;
      mkdirSync(MASTERS, { recursive: true });
      copyFileSync(served, src);
    }
    encode(src, join(ASSETS, "products", id), "product");
    if (DETAIL_CROPS.includes(id)) encode(src, join(ASSETS, "products", id), "detail", "crop=iw*0.6:ih*0.6,");
  }
  // Landscape keeps its 16:9 frame and its own widths.
  for (const w of [960, 1600, 2400]) {
    const src = join(ASSETS, "landscape", `himalaya-${w}.webp`);
    const avif = join(ASSETS, "landscape", `himalaya-${w}.avif`);
    if (existsSync(src) && !existsSync(avif)) ff(["-i", src, "-c:v", "libsvtav1", "-crf", "34", "-preset", "6", "-still-picture", "1", "-frames:v", "1", avif]);
  }
}

if (!process.argv.includes("--encode")) await fetchOriginals();
encodeAll();
console.log("assets: done");
