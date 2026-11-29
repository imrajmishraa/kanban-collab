# Skill sources — the ones that are not in §7

A skill query (`AGENTS.md` §3) starts here. This is the list of skills that have
been looked at, with the command that installs each and whether it belongs in this
repository. A skill only becomes a §7 row after its `SKILL.md` is read — this page
is what you check **before** asking, so the same candidate is not re-researched by
the next person.

Nothing here is adopted. Adopting one means four edits in one change: the `SKILL.md`
read from `~/.claude/skills/<name>/`, a row in `AGENTS.md` §7 with the case it must
not be used for, a row in [`skill-registry.md`](skill-registry.md), and
`node scripts/check-agents-skills.mjs --strict` passing.

## Finding one

`https://www.skills.sh/?q=<skill-name>` indexes most of the published skills. It
is a **search**, not a source: the row it returns points at a repository, and that
repository's `skills/<name>/SKILL.md` is what you read. A skill that the index does
not carry is not therefore absent — check the repository's own `skills/` folder
before concluding it does not exist.

Reading a skill you have not installed:

```bash
curl -sL https://raw.githubusercontent.com/<owner>/<repo>/<branch>/skills/<name>/SKILL.md
```

The branch matters: `main` is the default here, `master` on some repositories, and
a wrong branch returns a 404 that reads like "the skill is gone". Take the branch
from the repository page, not from memory. `docs/agents/skill-registry.md` records
the exact `blob/…` URL each verified skill was read from — start there, because
that URL has been checked.

## Install commands

Each was checked against the repository it names — the skill directory exists at
that path. Verified 2026-11-29.

```bash
npx skills add https://github.com/addyosmani/agent-skills --skill performance-optimization
npx skills add https://github.com/jakubkrehel/skills --skill better-colors
npx skills add https://github.com/mrgoonie/claudekit-skills --skill backend-development
npx skills add https://github.com/anthropics/knowledge-work-plugins --skill design-system
npx skills add https://github.com/arjunprabhulal/devops-skills --skill scalability-design
npx skills add https://github.com/mystenlabs/skills --skill naming-conventions
npx skills add https://github.com/timschoch/skilly --skill naming
npx skills add https://github.com/jabrena/plinth --skill 032-architecture-adr-non-functional-requirements
npx skills add https://github.com/affaan-m/ecc --skill api-design
npx skills add https://github.com/flutter/agent-plugins --skill flutter-apply-architecture-best-practices
npx skills add https://github.com/flutter/agent-plugins --skill flutter-architecting-apps
npx skills add https://github.com/browser-use/macos-harness --skill macos-harness
npx skills add https://github.com/coderabbitai/skills
npx skills add https://github.com/google-labs-code/stitch-skills
```

## What each one is, and whether it belongs here

| Skill | Source path | Verdict |
|---|---|---|
| `performance-optimization` | addyosmani/agent-skills `skills/performance-optimization` | **Fits** — the client ships a 147 kB motion vendor chunk, a 700ms marketing layer and an `analyze` script; this is the skill for that work |
| `better-colors` | jakubkrehel/skills `skills/better-colors` | **Fits, with a boundary** — the palette is `DESIGN.md` + `styles/tokens.css`, and `lint:colors` fails a raw utility. Use it to audit, never to replace the tokens |
| `backend-development` | mrgoonie/claudekit-skills `.claude/skills/backend-development` | **Fits** — Express/Node; the reliability phases are exactly this |
| `design-system` | anthropics/knowledge-work-plugins `design/skills/design-system` | **Fits, with a boundary** — `DESIGN.md` decides; this proposes |
| `scalability-design` | arjunprabhulal/devops-skills `skills/performance/scalability-design` | **Marginal** — capacity planning for a single-instance API. The open gaps are resilience, not throughput |
| `naming-conventions` | mystenlabs/skills `naming-conventions` | **Marginal** — identifiers, not storage keys. The naming problem here was four `kanban.*` key formats, and it is fixed |
| `naming` | timschoch/skilly `naming` | **Duplicate intent** of the row above — pick one |
| `032-architecture-adr-non-functional-requirements` | jabrena/plinth | **Marginal** — ADRs and non-functional requirements; `docs/` has no ADR practice to hang them on |
| `api-design` | affaan-m/ecc `.agents/skills/api-design` | **Overlaps** `api-and-interface-design`, already in §7. Two rows for one job is what §7 exists to prevent |
| `flutter-apply-architecture-best-practices` | flutter/agent-plugins | **No** — Flutter/Dart; this app is React + Express |
| `flutter-architecting-apps` | flutter/agent-plugins | **No** — same |
| `macos-harness` | browser-use/macos-harness | **No** — a macOS automation harness; nothing here drives a Mac app |
| `coderabbitai/skills` | whole repo, no `--skill` | **Unknown** — installs everything the repository publishes. List what lands before adopting any of it |
| `google-labs-code/stitch-skills` | whole repo, no `--skill` | **Unknown** — same. Stitch generates UI from a prompt; `DESIGN.md` owns the look |

## The two without `--skill`

`coderabbitai/skills` and `google-labs-code/stitch-skills` publish no single named
skill, so `npx skills add` takes whatever the repository offers. Run them, then
`ls ~/.claude/skills` and decide one at a time — the same rule as everything else
on this page.

## Answering a skill query

1. Read this page first. If the candidate is here, the verdict is already written —
   quote it rather than re-deriving it.
2. If it is not here, run `find-skills` and add the row to this page with its
   command and a verdict, in the same change that asks the question.
3. A `Fits` verdict is not adoption. Adoption is the four edits at the top, and the
   gate enforces two of them.
