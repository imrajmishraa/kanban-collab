# Agent documentation

How an agent works in this repository: which skill applies, what it owns, and
where its instructions stop.

This folder exists because `AGENTS.md` §7 is a **list**, and a list is not a
manual. The section says which skill to reach for and which case it must not be
used for; it cannot say what the skill actually instructs, because the source
lives outside this repository and changes without this repository knowing.

## Read in this order

| Document | Answers |
|---|---|
| [`AGENTS.md`](../../AGENTS.md) | the order of work, the evidence labels, the traps |
| [`skill-registry.md`](skill-registry.md) | where each skill came from, and how much of it was actually read |
| [`skill-selection.md`](skill-selection.md) | which skill wins when two disagree, and how to compose them |
| [`skill-sources.md`](skill-sources.md) | the skills that are **not** in §7: the install command, and whether each belongs here |

**Patterns** — how the work is done, by domain:

| Document | Answers |
|---|---|
| [`patterns/ui-design.md`](patterns/ui-design.md) | what decides the look, and where a design skill may act |
| [`patterns/component-development.md`](patterns/component-development.md) | one component, in the order that makes it reviewable |
| [`patterns/state-management.md`](patterns/state-management.md) | where client state lives, and the shape of a store |
| [`patterns/realtime-collaboration.md`](patterns/realtime-collaboration.md) | the line between the client's CRDT and the server's socket |
| [`patterns/error-handling.md`](patterns/error-handling.md) | designing an error, and handling one |

**Workflows** — the same, by task:

| Document | Answers |
|---|---|
| [`workflows/feature-development.md`](workflows/feature-development.md) | start to report, with the commands |
| [`workflows/bug-fixing.md`](workflows/bug-fixing.md) | from "something is wrong" to a proven cause |
| [`workflows/code-review.md`](workflows/code-review.md) | the ten questions, and the command behind each |
| [`workflows/documentation.md`](workflows/documentation.md) | where a page goes, and the passes to write it |

## The one rule

**This folder never overrides the repository.** `DESIGN.md`,
`docs/component-creation.md` and `docs/change-rules.md` decide what the code
looks like and how big a change may be. A skill — and therefore this
documentation of it — sits below all three. See
[`skill-selection.md`](skill-selection.md) for the ladder.

## What is verified here, and what is not

Twenty-eight of the fifty-one listed skills have had their `SKILL.md` read; the
rest are recorded as **Unverified**, which means: the row tells you what
`AGENTS.md` claims, not what the skill says. Read the skill before trusting the
row.

This is deliberate. A registry that marks everything "verified" is a registry
that has stopped being read.

The pattern and workflow pages are a different kind of claim: they document
**this repository**, which was read in full, and name the skills where their
boundary matters. They do not restate a skill's instructions — that is what a
guide under `skills/<name>/` will do, and it is why those are still missing.

## How the rest of it lands

Per-skill guides (`docs/agents/skills/<name>/`) are written one domain at a time,
because each one needs the skill's source open and the repository's matching
files open beside it. A guide written without both is a summary, and a summary is
what `AGENTS.md` §7 already is.

| Change | Adds | Needs | Status |
|---|---|---|---|
| 1 | the registry, the selection rules, the CI check | — | landed |
| 2 | `patterns/ui-design.md`, `patterns/component-development.md` | — (written from the repository) | landed |
| 3 | `patterns/state-management.md` | the eleven stores read | landed |
| 4 | `patterns/realtime-collaboration.md`, `patterns/error-handling.md` | `docs/realtime-collaboration.md`, the error factories | landed |
| 5 | `workflows/` ×4 | nothing new; they compose the patterns | landed |
| 6 | `skills/<name>/` — one folder per skill, domain by domain | that skill's source | next |
| — | registry rows → `Verified` as sources arrive | the skill's own `SKILL.md` | ongoing |

Each is a class-B change on its own (`docs/change-rules.md` §2). Doing them in
one pull request would be class C with no review path, and the budget gate
already refuses it.

`skill-guide-template.md` is the shape a `skills/<name>/` folder takes. Copy it,
fill it, and add the two rows the gate checks.

## The gates

```
node scripts/check-agents-skills.mjs --strict
node scripts/check-docs-links.mjs --strict
```

The first fails when `AGENTS.md` §7 and [`skill-registry.md`](skill-registry.md)
disagree, when a skill is listed twice, when a placeholder id (`ln-*`, `<name>`,
TODO) survives, when a `Verified` row names no source, when a guide is missing one
of its required sections, when a page names a skill the table does not list, when
`skill-selection.md` points at a file that does not exist, or when a guide link
does not resolve.

The second fails when a relative link in `docs/` or the root markdown points at
nothing, and warns about a page no reader can reach from `docs/README.md`.

Both run in the `agents` job of `.github/workflows/ci-cd.yml`.

Adding a skill means three edits in one change: the row in `AGENTS.md` §7 (with
the case it must not be used for), the row here (with what you read), and the
gates passing.
