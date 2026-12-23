import fs from "node:fs";
import path from "node:path";

type Category = "tailwind-color" | "hex-color" | "primitive-token" | "match-text";

interface Hit {
  file: string;
  line: number;
  category: Category;
  match: string;
}

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, "src");

const EXTENSIONS = new Set([".ts", ".tsx", ".css"]);

const IGNORED_FILES = new Set([
  path.normalize("src/styles/tokens.primitive.css"),
  path.normalize("src/styles/tokens.semantic.css"),
  path.normalize("src/styles/tokens.component.css"),
]);

const PALETTE_NAMES = [
  "slate",
  "gray",
  "zinc",
  "neutral",
  "stone",
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
].join("|");

const UTILITY_PREFIXES = [
  "bg",
  "text",
  "border",
  "border-t",
  "border-r",
  "border-b",
  "border-l",
  "border-x",
  "border-y",
  "ring",
  "ring-offset",
  "outline",
  "fill",
  "stroke",
  "from",
  "via",
  "to",
  "divide",
  "placeholder",
  "accent",
  "caret",
  "shadow",
  "decoration",
].join("|");

const TAILWIND_COLOR_RE = new RegExp(
  `(?:^|[\\s"'\\\`{:!])((?:${UTILITY_PREFIXES})-(?:(?:${PALETTE_NAMES})-(?:50|100|200|300|400|500|600|700|800|900|950)|white|black)(?:\\/\\d{1,3})?)(?=$|[\\s"'\\\`},;\\])])`,
  "g"
);

const HEX_COLOR_RE = /(?:^|[\s"'`:(,])(#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4}))(?=$|[\s"'`),;\]])/g;

const PRIMITIVE_TOKEN_RE = /--palette-[a-z0-9-]+/g;

// Forbid using `match` as a text color (only `bg-match` / `text-match-fg` are valid).
const MATCH_TEXT_RE =
  /(?:^|[\s"'`:!])(text-match(?!-fg)\b(?:\/\d{1,3})?|text-\(--match\)|text-\[var\(--match\)\]|color\s*:\s*var\(--match\))/g;

const IGNORE_COMMENT_RE = /token-ignore/;

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      files.push(...walkFiles(fullPath));
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }
  return files;
}

function scanFile(absPath: string): Hit[] {
  const relPath = path.normalize(path.relative(ROOT, absPath));
  if (IGNORED_FILES.has(relPath)) return [];

  const content = fs.readFileSync(absPath, "utf8");
  const lines = content.split(/\r?\n/);
  const hits: Hit[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const lineText = lines[idx];
    if (IGNORE_COMMENT_RE.test(lineText)) continue;

    // Skip single-line JS/TS comment lines to avoid noise from docs.
    const trimmed = lineText.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) continue;

    const lineNumber = idx + 1;

    for (const m of lineText.matchAll(TAILWIND_COLOR_RE)) {
      hits.push({
        file: relPath.replaceAll(path.sep, "/"),
        line: lineNumber,
        category: "tailwind-color",
        match: m[1],
      });
    }

    for (const m of lineText.matchAll(HEX_COLOR_RE)) {
      hits.push({
        file: relPath.replaceAll(path.sep, "/"),
        line: lineNumber,
        category: "hex-color",
        match: m[1],
      });
    }

    for (const m of lineText.matchAll(PRIMITIVE_TOKEN_RE)) {
      hits.push({
        file: relPath.replaceAll(path.sep, "/"),
        line: lineNumber,
        category: "primitive-token",
        match: m[0],
      });
    }

    for (const m of lineText.matchAll(MATCH_TEXT_RE)) {
      hits.push({
        file: relPath.replaceAll(path.sep, "/"),
        line: lineNumber,
        category: "match-text",
        match: m[1],
      });
    }
  }

  return hits;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const strict = args.has("--strict") || args.has("--fail");
  const verbose = args.has("--verbose");

  if (!fs.existsSync(SRC_DIR)) {
    console.error(`FAIL: source directory not found at ${SRC_DIR}`);
    process.exit(1);
  }

  const files = walkFiles(SRC_DIR);
  const allHits = files.flatMap(scanFile);

  const byCategory: Record<Category, number> = {
    "tailwind-color": 0,
    "hex-color": 0,
    "primitive-token": 0,
    "match-text": 0,
  };

  const byFile = new Map<string, Hit[]>();
  for (const hit of allHits) {
    byCategory[hit.category]++;
    const list = byFile.get(hit.file) ?? [];
    list.push(hit);
    byFile.set(hit.file, list);
  }

  const sortedFiles = [...byFile.entries()].sort(
    (a, b) => b[1].length - a[1].length
  );

  console.log("=== Design Token Audit (src/) ===");
  console.log(`Scanned files : ${files.length}`);
  console.log(`Total hits    : ${allHits.length}`);
  console.log(`  tailwind-color  : ${byCategory["tailwind-color"]}`);
  console.log(`  hex-color       : ${byCategory["hex-color"]}`);
  console.log(`  primitive-token : ${byCategory["primitive-token"]}`);
  console.log(`  match-text      : ${byCategory["match-text"]}`);

  if (sortedFiles.length > 0) {
    console.log("");
    console.log(verbose ? "All files with hits:" : "Top files with hits:");
    const listToShow = verbose ? sortedFiles : sortedFiles.slice(0, 15);
    for (const [file, hits] of listToShow) {
      console.log(`  ${String(hits.length).padStart(4)}  ${file}`);
      if (verbose) {
        for (const h of hits) {
          console.log(`        L${h.line} [${h.category}] ${h.match}`);
        }
      }
    }
    if (!verbose && sortedFiles.length > listToShow.length) {
      console.log(
        `  ... and ${sortedFiles.length - listToShow.length} more files (use --verbose for full list)`
      );
    }
  } else {
    console.log("");
    console.log("Clean! No raw colors or token violations found.");
  }

  console.log("");
  if (strict && allHits.length > 0) {
    console.error(
      `FAIL (--strict): found ${allHits.length} token violation(s).`
    );
    process.exit(1);
  }
  console.log(
    strict
      ? "PASS (--strict): 0 token violations."
      : "Report-only mode (exit 0). Pass --strict to fail CI on violations."
  );
}

main();
