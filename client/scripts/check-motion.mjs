#!/usr/bin/env node
/**
 * Motion rules — the numbers in `DESIGN.md` → *Motion principles*, checked in code.
 *
 * `check-surface.mjs` guards what the markup assumes about a screen; this guards
 * what it is allowed to do over time. Every id is stable, like the surface rules,
 * and the baseline is a `rule|file` count so a file can shrink without the ledger
 * pretending it grew.
 *
 *   motion/transition-all   `transition-all` / `transition: all` — name the properties
 *   motion/duration         a duration over the 300ms ceiling (Principle 9)
 *   motion/no-reduced       a transition with no `motion-reduce:` in the same class string
 *   motion/shadow-animate   a transition that animates `box-shadow`
 *   motion/shadow           an elevation shadow: depth is a hairline, not a shadow
 *
 * Run: node scripts/check-motion.mjs
 *      node scripts/check-motion.mjs --strict            exit 1 on new findings
 *      node scripts/check-motion.mjs --write-baseline    record today's state
 *      node scripts/check-motion.mjs --report            per-file table, nothing fails
 * Wired as: npm run lint:motion
 *
 * Limits worth knowing: these are regex heuristics over class strings, so a class
 * assembled by `cn()` from three places can be missed or flagged wrongly — the
 * baseline absorbs that. framer-motion's numeric `duration:` is not read at all;
 * `features/marketing/motion/motionTokens.ts` and its test are that guard.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../src", import.meta.url)));
const BASELINE_FILE = resolve(
  fileURLToPath(new URL("./motion-baseline.json", import.meta.url)),
);

/** `DESIGN.md` → Principle 9. A fourth number past it needs a row there first. */
const CEILING_MS = 300;

/**
 * The named exception this script can prove by location: `DURATION.reveal` (700ms)
 * and `DURATION.hold` (1400ms) live in `motionTokens.ts`, and `DESIGN.md` says so.
 * The 1200/900ms theme reveal is a CSS View Transition with no single home, so it
 * is grandfathered in the baseline instead of being exempted — visible, counted,
 * and shrinkable, rather than invisible.
 */
const DURATION_EXEMPT = /features\/marketing\/motion\//;

/** `DESIGN.md` → *Depth is a hairline*: the toast and the tooltip are the two exceptions. */
const SHADOW_EXEMPT = /components\/toaster\/|components\/Tooltips\//;

const TEST_FILE = /\.(test|spec)\.tsx?$/;
const strict = process.argv.includes("--strict");
const writeBaseline = process.argv.includes("--write-baseline");
const report = process.argv.includes("--report");

/* ── files ─────────────────────────────────────────────────────────────── */

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(tsx?|css)$/.test(entry)) out.push(full);
  }
  return out;
}

const files = walk(ROOT)
  .filter((full) => !TEST_FILE.test(full))
  .map((full) => ({
    full,
    rel: relative(ROOT, full).split("\\").join("/"),
    text: readFileSync(full, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""),
  }));

/* ── helpers ───────────────────────────────────────────────────────────── */

/** The class strings in a file, near enough: a 240-character window after `className=`. */
function classChunks(text) {
  const chunks = [];
  const re = /\bclassName\s*=\s*/g;
  let match;
  while ((match = re.exec(text)) !== null) {
    chunks.push({
      chunk: text.slice(match.index, match.index + 240),
      offset: match.index,
    });
  }
  return chunks;
}

const lineOf = (text, offset) => text.slice(0, offset).split("\n").length;
const toMs = (n, unit) => (unit === "s" ? n * 1000 : n);

/** `0 0 0 1px <colour>`: no blur, no offset, spread only. That is the hairline. */
const isHairline = (layer) =>
  /^\s*(inset\s+)?0(px)?\s+0(px)?\s+0(px)?\s+\d*\.?\d+px\b/.test(layer.trim());

const findings = [];
const stats = new Map();

function add(rule, file, line, detail) {
  findings.push({ rule, file: file.rel, line, detail });
}

/* ── rules ─────────────────────────────────────────────────────────────── */

for (const file of files) {
  const s = { transitions: 0, maxMs: 0, shadows: 0, reduced: 0 };
  stats.set(file.rel, s);
  const isCss = file.rel.endsWith(".css");

  /* 1. transition-all */
  file.text.split("\n").forEach((line, index) => {
    if (
      /transition\s*:\s*all\b/.test(line) ||
      /(?:^|[\s"'`:])transition-all(?=[\s"'`]|$)/.test(line)
    ) {
      add(
        "motion/transition-all",
        file,
        index + 1,
        "name the properties (transition-colors, transition-opacity, …)",
      );
    }
  });

  /* 2. duration over the ceiling */
  const exemptDuration = DURATION_EXEMPT.test(file.rel);
  const seenMs = [];

  for (const m of file.text.matchAll(/\bduration-(\d+)\b/g)) {
    seenMs.push({ ms: parseInt(m[1], 10), offset: m.index });
  }
  for (const m of file.text.matchAll(/\bduration-\[(\d*\.?\d+)(ms|s)\]/g)) {
    seenMs.push({ ms: toMs(parseFloat(m[1]), m[2]), offset: m.index });
  }
  if (isCss) {
    let offset = 0;
    for (const line of file.text.split("\n")) {
      if (/(transition|animation)/.test(line) && !/-delay\b/.test(line)) {
        for (const m of line.matchAll(/(\d*\.?\d+)(ms|s)\b/g)) {
          seenMs.push({ ms: toMs(parseFloat(m[1]), m[2]), offset });
        }
      }
      offset += line.length + 1;
    }
  }
  for (const { ms, offset } of seenMs) {
    s.maxMs = Math.max(s.maxMs, ms);
    if (ms > CEILING_MS && !exemptDuration) {
      add(
        "motion/duration",
        file,
        lineOf(file.text, offset),
        `${ms}ms is over the ${CEILING_MS}ms ceiling — shorten it, or add a row to DESIGN.md → "The three numbers past the ceiling"`,
      );
    }
  }

  /* 3. every transition carries motion-reduce */
  for (const { chunk, offset } of classChunks(file.text)) {
    const hasTransition =
      /(?:^|[\s"'`:])transition(?:-[a-z]+)?(?=[\s"'`]|$)/.test(chunk);
    if (!hasTransition) continue;
    s.transitions += 1;
    if (/motion-reduce:/.test(chunk)) s.reduced += 1;
    else
      add(
        "motion/no-reduced",
        file,
        lineOf(file.text, offset),
        "transition with no motion-reduce:transition-none",
      );
  }

  /* 4. never animate box-shadow */
  file.text.split("\n").forEach((line, index) => {
    const tailwind =
      /(?:^|[\s"'`:])transition-shadow(?=[\s"'`]|$)/.test(line) ||
      /transition-\[[^\]]*shadow/.test(line);
    const css = /transition[^;]*box-shadow/.test(line);
    if (tailwind || css) {
      add(
        "motion/shadow-animate",
        file,
        index + 1,
        "never animate box-shadow: animate transform or opacity",
      );
    }
  });

  /* 5. elevation shadows */
  if (!SHADOW_EXEMPT.test(file.rel)) {
    file.text.split("\n").forEach((line, index) => {
      let elevation = 0;
      for (const m of line.matchAll(/box-shadow\s*:\s*([^;}]+)/g)) {
        const v = m[1].trim();
        if (/^(none|inherit|initial|unset)\b/.test(v) || v.startsWith("var("))
          continue;
        for (const layer of v.split(/,(?![^(]*\))/))
          if (!isHairline(layer)) elevation += 1;
      }
      for (const m of line.matchAll(
        /(?:^|[\s"'`:])(?:drop-)?shadow(?:-(?:sm|md|lg|xl|2xl|inner))?(?=[\s"'`]|$)/g,
      )) {
        elevation += 1;
      }
      for (const m of line.matchAll(/shadow-\[([^\]]+)\]/g)) {
        if (!isHairline(m[1].replace(/_/g, " "))) elevation += 1;
      }
      if (elevation > 0) {
        s.shadows += elevation;
        add(
          "motion/shadow",
          file,
          index + 1,
          "depth is a hairline (DESIGN.md → Values): use a border, not a shadow",
        );
      }
    });
  }
}

/* ── report mode ───────────────────────────────────────────────────────── */

if (report) {
  const rows = [...stats.entries()]
    .filter(([, s]) => s.transitions || s.maxMs || s.shadows)
    .map(
      ([file, s]) =>
        `| \`${file}\` | ${s.transitions} | ${s.reduced} | ${s.maxMs || "—"} | ${s.shadows} |`,
    );
  console.log("| File | Transitions | With motion-reduce | Max ms | Shadows |");
  console.log("|------|-------------|--------------------|--------|---------|");
  for (const row of rows) console.log(row);
  process.exit(0);
}

/* ── baseline ──────────────────────────────────────────────────────────── */

const key = (finding) => `${finding.rule}|${finding.file}`;

if (writeBaseline) {
  const baseline = {};
  for (const finding of findings)
    baseline[key(finding)] = (baseline[key(finding)] ?? 0) + 1;
  writeFileSync(BASELINE_FILE, `${JSON.stringify(baseline, null, 2)}\n`);
  console.log(
    `Wrote ${Object.keys(baseline).length} baseline entries (${findings.length} findings) to ${relative(process.cwd(), BASELINE_FILE)}`,
  );
  process.exit(0);
}

let baseline = {};
try {
  baseline = JSON.parse(readFileSync(BASELINE_FILE, "utf8"));
} catch {
  /* No baseline yet: everything counts as new. */
}

const seen = {};
const fresh = [];
const known = [];
for (const finding of findings) {
  const id = key(finding);
  seen[id] = (seen[id] ?? 0) + 1;
  if (seen[id] <= (baseline[id] ?? 0)) known.push(finding);
  else fresh.push(finding);
}

const byRule = (list) => {
  const out = {};
  for (const finding of list) out[finding.rule] = (out[finding.rule] ?? 0) + 1;
  return out;
};

console.log(
  `motion: ${findings.length} findings — ${known.length} grandfathered, ${fresh.length} new`,
);
if (known.length > 0) console.log("  grandfathered:", byRule(known));

if (fresh.length > 0) {
  console.log("\nNEW findings (fix these, or the PR fails):");
  for (const finding of fresh.slice(0, 40)) {
    console.log(
      `  ${finding.file}:${finding.line}  ${finding.rule}  ${finding.detail}`,
    );
  }
  if (fresh.length > 40) console.log(`  … ${fresh.length - 40} more`);
}

if (fresh.length > 0 && strict) process.exit(1);
if (fresh.length > 0)
  console.log(
    "\nRun with --strict to fail, or --write-baseline to accept today's state.",
  );
