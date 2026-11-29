#!/usr/bin/env node
/**
 * Install every skill the registry has verified.
 *
 * The registry is the source of truth, not this file: each row already carries
 * the repository, the `SKILL.md` it was read from and the command that installs
 * it. So this reads the table and runs those commands rather than keeping a
 * second list that drifts the first time a skill is added.
 *
 *   node scripts/install-skills.mjs                 # dry run — prints the plan
 *   node scripts/install-skills.mjs --run           # installs, skipping what is already there
 *   node scripts/install-skills.mjs --run --global  # into the user-level skills dir
 *   node scripts/install-skills.mjs --only impeccable --only zustand --run
 *   node scripts/install-skills.mjs --list          # names only, for a shell loop
 *
 * What it will not do:
 *
 *   - install a `Rejected` skill. Those rows exist so the same suggestion does
 *     not arrive twice; they were considered and are not adopted here.
 *   - install an `Unverified` one. No source was read, so there is no command
 *     to trust — the row says `not inspected` on purpose.
 *   - overwrite a skill that is already installed. It says so and moves on; the
 *     CLI's `update` is the verb for refreshing one.
 *
 * Every install is **verified on disk** afterwards. The CLI has exited 0 without
 * writing anything — a wrong subcommand does that — and "the command ran" is not
 * the same claim as "the skill is there".
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = resolve(import.meta.dirname, "..");
const REGISTRY = resolve(ROOT, "docs/agents/skill-registry.md");

const argv = process.argv.slice(2);
const has = (flag) => argv.includes(flag);
const valueOf = (flag) => {
  const out = [];
  argv.forEach((arg, i) => {
    if (arg === flag && argv[i + 1] && !argv[i + 1].startsWith("--")) out.push(argv[i + 1]);
    if (arg.startsWith(`${flag}=`)) out.push(arg.slice(flag.length + 1));
  });
  return out;
};

const RUN = has("--run");
const GLOBAL = has("--global");
const NAMES_ONLY = has("--list");
const ONLY = valueOf("--only")
  .flatMap((v) => v.split(","))
  .map((s) => s.trim())
  .filter(Boolean);

/* ── the registry ─────────────────────────────────────────────────────── */

const cells = (line) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

const skillName = (cell) => {
  const ticked = cell.match(/`([^`]+)`/);
  return (ticked ? ticked[1] : cell).trim();
};

if (!existsSync(REGISTRY)) {
  console.error(`No registry at ${REGISTRY}.`);
  process.exit(1);
}

const rows = [];
let columns = {};
for (const line of readFileSync(REGISTRY, "utf8").split("\n")) {
  if (!line.startsWith("|")) continue;
  const row = cells(line);
  if (!row[0].startsWith("`")) {
    if (/^skill$/i.test(row[0])) columns = Object.fromEntries(row.map((h, i) => [h.toLowerCase(), i]));
    continue;
  }
  const at = (name, fallback) => row[columns[name] ?? fallback] ?? "";
  rows.push({
    name: skillName(row[columns.skill ?? 0]),
    install: at("install command", 3).replace(/`/g, "").trim(),
    status: at("status", 4),
  });
}

/* ── what to install ──────────────────────────────────────────────────── */

const selected = rows.filter((row) => (ONLY.length ? ONLY.includes(row.name) : true));

const unknown = ONLY.filter((name) => !rows.some((row) => row.name === name));
if (unknown.length) {
  console.error(`Not in the registry: ${unknown.join(", ")}`);
  process.exit(1);
}

const wanted = [];
const skipped = [];
for (const row of selected) {
  if (row.status === "Rejected") {
    skipped.push({ name: row.name, why: "rejected — considered, not adopted here" });
    continue;
  }
  if (row.status === "Unverified") {
    skipped.push({ name: row.name, why: "unverified — no source was read, so no command to trust" });
    continue;
  }
  if (!row.install.startsWith("npx skills add ")) {
    skipped.push({ name: row.name, why: "the registry row has no install command" });
    continue;
  }
  wanted.push(row);
}

/* Where a skill lands depends on the CLI's scope, so every candidate is checked
   rather than one guessed path. */
const skillDirs = GLOBAL
  ? [resolve(homedir(), ".claude/skills"), resolve(homedir(), ".agents/skills")]
  : [
      resolve(ROOT, ".claude/skills"),
      resolve(ROOT, ".agents/skills"),
      resolve(homedir(), ".claude/skills"),
      resolve(homedir(), ".agents/skills"),
    ];

const where = (name) => skillDirs.find((dir) => existsSync(resolve(dir, name))) ?? null;

if (NAMES_ONLY) {
  for (const row of wanted) console.log(row.name);
  process.exit(0);
}

const plan = wanted.map((row) => {
  const dir = where(row.name);
  const args = row.install.split(" ").slice(3); // drop "npx skills add"
  if (GLOBAL) args.push("--global");
  args.push("--yes");
  return { ...row, dir, args };
});

const todo = plan.filter((row) => !row.dir);
const already = plan.filter((row) => row.dir);

console.log(
  `registry: ${rows.length} skills · ${wanted.length} installable (Verified)` +
    `${ONLY.length ? ` · filtered to ${ONLY.length}` : ""}`,
);
if (already.length) {
  console.log(`already installed: ${already.length}`);
  for (const row of already) console.log(`  ${row.name} — ${row.dir}`);
}
if (skipped.length) {
  console.log(`skipped: ${skipped.length}`);
  for (const s of skipped) console.log(`  ${s.name} — ${s.why}`);
}

if (!RUN) {
  console.log(`\nwould install ${todo.length}:\n`);
  for (const row of todo) console.log(`  npx skills add ${row.args.join(" ")}`);
  console.log("\nnothing was run. add --run to install.");
  process.exit(0);
}

/* ── run, then check the disk ─────────────────────────────────────────── */

let failed = 0;
for (const [index, row] of todo.entries()) {
  process.stdout.write(`[${index + 1}/${todo.length}] ${row.name} … `);
  let cliError = "";
  try {
    execFileSync("npx", ["--yes", "skills", "add", ...row.args], {
      cwd: ROOT,
      stdio: "pipe",
      timeout: 180_000,
    });
  } catch (error) {
    cliError = String(error.stderr ?? error.message ?? "").trim().split("\n").slice(-2).join(" ");
  }

  const landed = where(row.name);
  if (landed) {
    console.log(`ok — ${landed}`);
  } else {
    failed += 1;
    console.log(`NOT installed${cliError ? ` — ${cliError}` : " — the CLI reported success but wrote nothing"}`);
  }
}

console.log(`\ninstalled ${todo.length - failed}, failed ${failed}, already present ${already.length}.`);
if (failed) {
  console.log("Nothing is assumed: a skill counts as installed only when its directory exists.");
  for (const dir of skillDirs) {
    const exists = existsSync(dir);
    console.log(`  looked in ${dir}${exists ? "" : " (absent)"}`);
  }
}
process.exit(failed ? 1 : 0);
