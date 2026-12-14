// Fails on colour literals outside src/styles/tokens/palette.css (docs/DESIGN_SYSTEM.md §1.1).
// Allowed everywhere: currentColor, transparent, color-mix() over role tokens. JSON data (product swatches) is not scanned.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PALETTE = "src/styles/tokens/palette.css";

// Legacy files not yet migrated. Each leaves with the phase that replaces it (docs/BUILD_PLAN.md).
export const ALLOWLIST = [
  "src/routes/vault/VaultChambers.tsx", // Phases 3–5: split into per-vault routes, then deleted
  "src/routes/vault/premium/Lookbook.tsx", // Phase 4
  "src/routes/vault/luxury/ClothCarousel.tsx", // Phase 4
  "src/components/unlock/EliteUnlockProgressBar.tsx", // Phase 5: replaced by UnlockProgress
];

// CSS named colours (CSS Color 4), minus transparent/currentColor which are allowed.
const NAMED =
  "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen".split(
    " ",
  );
const TW_PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

const RULES = [
  { name: "hex colour", re: /(?<![\w&/%-])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g },
  { name: "colour function", re: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/g },
  // A named colour used as a value: after `:`, `(`, `,`, `=` + quote, or as a whole quoted string.
  { name: "named colour", re: new RegExp(`(?:[:(,]\\s*|=\\s*["'{]\\s*|["'\`]|\\bin oklab,\\s*)(?:${NAMED.join("|")})\\b(?![-\\w])`, "g") },
  { name: "Tailwind palette class", re: new RegExp(`\\b[a-z]+-(?:white|black|(?:${TW_PALETTE})-\\d{2,3})\\b`, "g") },
];

/** Strips comments so documentation may name colours. */
function stripComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
}

/** Returns { line, rule, match } for each colour literal in a file's text. */
export function findColourLiterals(text) {
  const clean = stripComments(text);
  const hits = [];
  for (const { name, re } of RULES) {
    for (const m of clean.matchAll(re)) {
      hits.push({ line: clean.slice(0, m.index).split("\n").length, rule: name, match: m[0].trim() });
    }
  }
  return hits.sort((a, b) => a.line - b.line);
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (/\.(css|tsx?|jsx?|mjs|html)$/.test(entry.name) && !/\.test\./.test(entry.name)) yield path;
  }
}

function main() {
  const files = [...walk(join(ROOT, "src")), join(ROOT, "index.html")];
  let failures = 0;
  for (const file of files) {
    const rel = relative(ROOT, file).split(sep).join("/");
    if (rel === PALETTE || ALLOWLIST.includes(rel)) continue;
    for (const hit of findColourLiterals(readFileSync(file, "utf8"))) {
      console.error(`${rel}:${hit.line}  ${hit.rule}: ${hit.match}`);
      failures++;
    }
  }
  if (failures) {
    console.error(`\nlint:tokens: ${failures} colour literal(s) outside ${PALETTE}. Use a role token (--surface, --ink, --line …).`);
    process.exit(1);
  }
  console.log(`lint:tokens: ok (${files.length} files, ${ALLOWLIST.length} allowlisted legacy files)`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
