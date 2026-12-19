// Encodes .asset-masters/hero.mp4 via 2x motion interpolation (48fps -> ~480 frames) into
// 1920px desktop and 1080px mobile WebP sequences under public/assets/hero/.
// Automatically lowers desktop WebP quality from 80 to 74 if desktop exceeds 60 MB.
//   node scripts/encode-hero.mjs [--input path/to/video.mp4]
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const HERO_DIR = join(root, "public", "assets", "hero");
const TMP_DIR = join(root, ".asset-masters", ".hero-tmp");
const MAX_DESKTOP_BYTES = 60 * 1024 * 1024;

function argValue(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return idx !== -1 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const input = resolve(root, argValue("--input", ".asset-masters/hero.mp4"));

function sumBytes(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".webp"))
    .reduce((acc, f) => acc + statSync(join(dir, f)).size, 0);
}

function main() {
  rmSync(TMP_DIR, { recursive: true, force: true });
  rmSync(HERO_DIR, { recursive: true, force: true });
  mkdirSync(TMP_DIR, { recursive: true });
  mkdirSync(HERO_DIR, { recursive: true });

  const probe = execFileSync(
    "ffprobe",
    ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,r_frame_rate", "-of", "csv=p=0", input],
    { encoding: "utf8" },
  ).trim();
  const [wStr, fpsStr] = probe.split(",");
  const srcWidth = Number.parseInt(wStr, 10);
  const [num, den = "1"] = fpsStr.split("/");
  const srcFps = Number(num) / Number(den);
  const targetFps = Math.round(srcFps * 2);
  console.log(`Source: ${srcWidth}px wide @ ${srcFps.toFixed(3)} fps -> 2x target ${targetFps} fps`);

  // 1. 2x bidirectional motion-compensated interpolation (cleanest factor).
  const x2 = join(TMP_DIR, "x2.mp4");
  execFileSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      input,
      "-an",
      "-vf",
      `minterpolate=fps=${targetFps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`,
      "-c:v",
      "libx264",
      "-crf",
      "10",
      "-preset",
      "slow",
      "-pix_fmt",
      "yuv420p",
      x2,
    ],
    { stdio: "inherit" },
  );

  // 2. Desktop: 1920px wide, luma-only light unsharp, WebP quality 80 (fall back to 74 if > 60 MB).
  const desktopDir = join(HERO_DIR, "desktop");
  mkdirSync(desktopDir, { recursive: true });
  const encodeDesktop = (q) => {
    rmSync(desktopDir, { recursive: true, force: true });
    mkdirSync(desktopDir, { recursive: true });
    execFileSync(
      "ffmpeg",
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        x2,
        "-vf",
        "scale=1920:-2:flags=lanczos+accurate_rnd,unsharp=5:5:0.5:3:3:0.0",
        "-c:v",
        "libwebp",
        "-quality",
        String(q),
        "-compression_level",
        "6",
        "-preset",
        "picture",
        join(desktopDir, "f_%04d.webp"),
      ],
      { stdio: "inherit" },
    );
  };

  encodeDesktop(80);
  let desktopBytes = sumBytes(desktopDir);
  if (desktopBytes > MAX_DESKTOP_BYTES) {
    console.log(`Desktop ${(desktopBytes / (1024 * 1024)).toFixed(2)} MB > 60 MB; re-encoding at quality 74...`);
    encodeDesktop(74);
    desktopBytes = sumBytes(desktopDir);
  }

  // 3. Mobile: 1080px wide, luma-only light unsharp, WebP quality 72.
  const mobileDir = join(HERO_DIR, "mobile");
  mkdirSync(mobileDir, { recursive: true });
  execFileSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      x2,
      "-vf",
      "scale=1080:-2:flags=lanczos+accurate_rnd,unsharp=5:5:0.5:3:3:0.0",
      "-c:v",
      "libwebp",
      "-quality",
      "72",
      "-compression_level",
      "6",
      join(mobileDir, "f_%04d.webp"),
    ],
    { stdio: "inherit" },
  );
  const mobileBytes = sumBytes(mobileDir);

  copyFileSync(join(desktopDir, "f_0001.webp"), join(HERO_DIR, "poster-desktop.webp"));
  copyFileSync(join(mobileDir, "f_0001.webp"), join(HERO_DIR, "poster-mobile.webp"));

  const count = readdirSync(desktopDir).filter((f) => f.endsWith(".webp")).length;
  const mb = (b) => `${(b / (1024 * 1024)).toFixed(2)} MB`;
  console.log(`Done: ${count} frames | desktop ${mb(desktopBytes)} | mobile ${mb(mobileBytes)}`);

  rmSync(TMP_DIR, { recursive: true, force: true });
}

main();
