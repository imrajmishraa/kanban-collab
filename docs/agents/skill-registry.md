# Skill registry

Every skill `AGENTS.md` §7 lists, with where it came from, how much of it was
actually read, and which document to follow when you use it.

The table in `AGENTS.md` is the list you read first; this file is the evidence
behind it. `node scripts/check-agents-skills.mjs --strict` fails when the two
disagree, so a row cannot exist in one and not the other.

Every row carries the skill's **original repository**, a direct link to the
`SKILL.md` it was read from, and the command that installs it. The links are not
transcribed by hand: each one is the `html_url` GitHub returned for that path, and
each install command names the repository the same row links to. A row whose
source was never inspected says `not inspected` and has no link — an invented URL
is worse than an empty cell, because the next reader trusts it.

`node scripts/check-agents-skills.mjs --strict` checks the shape of all of it:
the repository URL, that the source is a `blob/…/SKILL.md` link on that same
repository, and that the install command names that repository too.

## Status

| Status | Means |
|---|---|
| **Verified** | The skill's own `SKILL.md` was read, and the "owns" column is what it actually says |
| **Unverified** | The skill is listed, but its source was not available to read. The row records only what `AGENTS.md` claims — do not treat it as the skill's instruction |
| **Planned** | Agreed but not yet written; the guide lands in a later change |
| **Rejected** | Considered and not adopted here, with the reason. Kept visible so the same suggestion does not arrive twice |

**Do not document an Unverified skill as if it were read.** If you use one, say
in the report which parts you relied on and that its source was not inspected.

## The registry

| Skill | GitHub Repository | Skill Source | Install Command | Status | Owns | Guide |
|---|---|---|---|---|---|---|
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | `npx skills add https://github.com/anthropics/skills --skill frontend-design` | Verified | the process of a new surface: commit to a direction, critique it, remove one accessory | — |
| `web-artifacts-builder` | [anthropics/skills](https://github.com/anthropics/skills) | [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/web-artifacts-builder/SKILL.md) | `npx skills add https://github.com/anthropics/skills --skill web-artifacts-builder` | Verified | a multi-screen throwaway prototype; port, never paste | — |
| `theme-factory` | [anthropics/skills](https://github.com/anthropics/skills) | [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/theme-factory/SKILL.md) | `npx skills add https://github.com/anthropics/skills --skill theme-factory` | Verified | a throwaway artifact's palette, on request only | — |
| `stageshow` | [benjitaylor/skills](https://github.com/benjitaylor/skills) | [SKILL.md](https://github.com/benjitaylor/skills/blob/main/stageshow/SKILL.md) | `npx skills add https://github.com/benjitaylor/skills --skill stageshow` | Verified | faux product UI for marketing and docs: framing, crop, one authored action | — |
| `webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills) | [SKILL.md](https://github.com/anthropics/skills/blob/main/skills/webapp-testing/SKILL.md) | `npx skills add https://github.com/anthropics/skills --skill webapp-testing` | Verified | the browser sweep: widths, keyboard path, hover-vs-focus, screenshots | — |
| `vercel-composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | [SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/composition-patterns/SKILL.md) | `npx skills add https://github.com/vercel-labs/agent-skills --skill composition-patterns` | Verified | component API shape: variants, compound parts, lifted state | — |
| `ui-sdk` | [vercel-labs/ui](https://github.com/vercel-labs/ui) | [SKILL.md](https://github.com/vercel-labs/ui/blob/main/packages/core/skills/ui-sdk/SKILL.md) | `npx skills add https://github.com/vercel-labs/ui --skill ui-sdk` | Verified | unstyled behaviour components, and the ARIA they carry | — |
| `prototype` | [mattpocock/skills](https://github.com/mattpocock/skills) | [SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/engineering/prototype/SKILL.md) | `npx skills add https://github.com/mattpocock/skills --skill prototype` | Verified | throwaway code that answers one design question | — |
| `api-and-interface-design` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | [SKILL.md](https://github.com/addyosmani/agent-skills/blob/main/skills/api-and-interface-design/SKILL.md) | `npx skills add https://github.com/addyosmani/agent-skills --skill api-and-interface-design` | Verified | stable API and module boundaries: contracts, error shape, versioning | — |
| `code-review` | [mattpocock/skills](https://github.com/mattpocock/skills) | [SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md) | `npx skills add https://github.com/mattpocock/skills --skill code-review` | Verified | a review of a branch or PR since a fixed point, on two axes: the repo's documented standards, and what the spec asked for | — |
| `hugeicons` | [hugeicons/hugeicons](https://github.com/hugeicons/hugeicons) | [SKILL.md](https://github.com/hugeicons/hugeicons/blob/main/skills/hugeicons/SKILL.md) | `npx skills add https://github.com/hugeicons/hugeicons --skill hugeicons` | Verified | choosing, sizing and stroking an icon from the library already in use | — |
| `better-typography` | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | [SKILL.md](https://github.com/jakubkrehel/skills/blob/main/skills/better-typography/SKILL.md) | `npx skills add https://github.com/jakubkrehel/skills --skill better-typography` | Verified | how text renders: scale, spacing, features, wrapping, truncation, punctuation | — |
| `web-typography` | [wondelai/skills](https://github.com/wondelai/skills) | [SKILL.md](https://github.com/wondelai/skills/blob/main/web-typography/SKILL.md) | `npx skills add https://github.com/wondelai/skills --skill web-typography` | Verified | selecting, pairing and loading typefaces — **out of scope for this app**, where the three families are fixed | — |
| `uizze-ui` | [uizze/uizze](https://github.com/uizze/uizze) | [SKILL.md](https://github.com/uizze/uizze/blob/main/skills/uizze-ui/SKILL.md) | `npx skills add https://github.com/uizze/uizze --skill uizze-ui` | Verified | UI/UX patterns and real-app examples, in a prototype | — |
| `transitions.dev` | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | [SKILL.md](https://github.com/Jakubantalik/transitions.dev/blob/main/skills/transitions-dev/SKILL.md) | `npx skills add https://github.com/Jakubantalik/transitions.dev --skill transitions-dev` | Verified | a transition's duration and curve — and its `transitions review` pass, which finds ad-hoc durations worth tokenising | — |
| `transitions-polish` | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | [SKILL.md](https://github.com/Jakubantalik/transitions.dev/blob/main/skills/transitions-polish/SKILL.md) | `npx skills add https://github.com/Jakubantalik/transitions.dev --skill transitions-polish` | Verified | tuning motion that already exists: which token a duration, distance, scale or blur should reference — matched on what the motion does, never on the nearest number — plus the open/close asymmetry, hover in/out, stagger and intent-delay rules. Its scale runs to 500ms and ships colour tokens; both are out of scope here | — |
| `react-resizable-panels-v3-to-v4` | [wenerme/ai](https://github.com/wenerme/ai) | [SKILL.md](https://github.com/wenerme/ai/blob/main/skills/react-resizable-panels-v3-to-v4/SKILL.md) | `npx skills add https://github.com/wenerme/ai --skill react-resizable-panels-v3-to-v4` | Verified | the v3 → v4 migration of `react-resizable-panels`: `PanelGroup` → `Group`, `PanelResizeHandle` → `Separator`, numbers turning from percent to pixels, the `order`/`onCollapse`/`onExpand` removals, and the renamed CSS data attributes. Written in Chinese, which does not change the API tables | — |
| `flutter-build-responsive-layout` | [flutter/agent-plugins](https://github.com/flutter/agent-plugins) | [SKILL.md](https://github.com/flutter/agent-plugins/blob/main/skills/flutter-build-responsive-layout/SKILL.md) | `npx skills add https://github.com/flutter/agent-plugins --skill flutter-build-responsive-layout` | Rejected | adaptive layout **in Flutter**: `LayoutBuilder`, `MediaQuery`, `Expanded`/`Flexible`, and the space/constraint rules those widgets imply — not applicable: this repository has no Dart and no Flutter. Its one transferable idea — decide the breakpoint from measured space, not from the device name — is already `change-rules.md` §5 | — |
| `flutter-fix-layout-issues` | [flutter/agent-plugins](https://github.com/flutter/agent-plugins) | [SKILL.md](https://github.com/flutter/agent-plugins/blob/main/skills/flutter-fix-layout-issues/SKILL.md) | `npx skills add https://github.com/flutter/agent-plugins --skill flutter-fix-layout-issues` | Rejected | diagnosing Flutter layout failures — `RenderFlex overflowed`, `Vertical viewport was given unbounded height` — through the Dart/Flutter MCP tools. Not applicable: those errors are Flutter's render objects, and this app's overflow is CSS | — |
| `Animation Principles - Deep Dive` | [dylantarre/animation-principles](https://github.com/dylantarre/animation-principles) | [SKILL.md](https://github.com/dylantarre/animation-principles/blob/main/skills/04-by-skill-level/deep-dive/SKILL.md) | `npx skills add https://github.com/dylantarre/animation-principles --skill deep-dive` | Verified | Disney's twelve principles with their technical numbers — volume-preserving squash, anticipation at 1:3 of the action, silhouette staging, settle and overshoot — as the **theory** behind a motion decision | — |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | [SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) | `npx skills add https://github.com/vercel-labs/agent-skills --skill react-best-practices` | Verified | React structure and rendering performance | — |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | [SKILL.md](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) | `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines` | Verified | a review of UI code against the Web Interface Guidelines | — |
| `brainstorming` | [obra/superpowers](https://github.com/obra/superpowers) | [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md) | `npx skills add https://github.com/obra/superpowers --skill brainstorming` | Verified | turning a feature request into a scope by asking the developer — states, edges, what must not change | — |
| `systematic-debugging` | [obra/superpowers](https://github.com/obra/superpowers) | [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/systematic-debugging/SKILL.md) | `npx skills add https://github.com/obra/superpowers --skill systematic-debugging` | Verified | reproducing and isolating a failure before changing code | — |
| `test-driven-development` | [obra/superpowers](https://github.com/obra/superpowers) | [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/test-driven-development/SKILL.md) | `npx skills add https://github.com/obra/superpowers --skill test-driven-development` | Verified | the failing test first, before implementation code | — |
| `executing-plans` | [obra/superpowers](https://github.com/obra/superpowers) | [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md) | `npx skills add https://github.com/obra/superpowers --skill executing-plans` | Verified | carrying out an agreed plan step by step, in this session | — |
| `using-git-worktrees` | [obra/superpowers](https://github.com/obra/superpowers) | [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/using-git-worktrees/SKILL.md) | `npx skills add https://github.com/obra/superpowers --skill using-git-worktrees` | Verified | an isolated checkout per task, before a multi-step change | — |
| `verification-before-completion` | [obra/superpowers](https://github.com/obra/superpowers) | [SKILL.md](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md) | `npx skills add https://github.com/obra/superpowers --skill verification-before-completion` | Verified | running the gates and reading the output before claiming done | — |
| `codebase-design` | [mattpocock/skills](https://github.com/mattpocock/skills) | [SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/engineering/codebase-design/SKILL.md) | `npx skills add https://github.com/mattpocock/skills --skill codebase-design` | Verified | deep modules: where a seam goes, what a module exposes | — |
| `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) | [SKILL.md](https://github.com/vercel-labs/skills/blob/main/skills/find-skills/SKILL.md) | `npx skills add https://github.com/vercel-labs/skills --skill find-skills` | Verified | discovering whether a skill exists before writing the work by hand | — |
| `redis-connections` | [redis/agent-skills](https://github.com/redis/agent-skills) | [SKILL.md](https://github.com/redis/agent-skills/blob/main/skills/redis-connections/SKILL.md) | `npx skills add https://github.com/redis/agent-skills --skill redis-connections` | Verified | the Redis client: shared connections, pipelining, client-side caching, socket timeouts, and the commands never to call in production | — |
| `redis-core` | [redis/agent-skills](https://github.com/redis/agent-skills) | [SKILL.md](https://github.com/redis/agent-skills/blob/main/skills/redis-core/SKILL.md) | `npx skills add https://github.com/redis/agent-skills --skill redis-core` | Verified | the data model: which structure for which job, and colon-separated key names | — |
| `icons-badges` | — | not inspected | — | Unverified | icon and badge patterns, and the motion that carries them | — |
| `better-icons` | — | not inspected | — | Unverified | a second reading when an icon is ambiguous | — |
| `pikaicons-skills` | — | not inspected | — | Unverified | icon motion only — not an icon set | — |
| `doodle` | — | not inspected | — | Unverified | a sketch or hand-drawn accent inside a note | — |
| `vercel-ui-skills` | — | not inspected | — | Unverified | component structure for a new surface | — |
| `impeccable` (`typeset`, `layout`) | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | [SKILL.md](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/SKILL.md) | `npx skills add https://github.com/pbakaus/impeccable --skill impeccable` | Verified | one skill with named modes, each its own reference file: `typeset` improves hierarchy, role scale, measure and weight; `layout` fixes spacing, rhythm and visual hierarchy (`reference/layout.md`); `audit` and `critique` review instead of edit. It improves the faces and tokens `DESIGN.md` already sets | — |
| `writing-guidelines` | — | not inspected | — | Unverified | voice, tone and house style for `docs/` prose | — |
| `vercel-deploy` | — | not inspected | — | Unverified | Vercel-side deploy steps — the API project only | — |
| `better-auth-best-practices` | — | not inspected | — | Unverified | a review of the sign-in flow's shape | — |
| `zustand` | — | not inspected | — | Unverified | the shape of a new store | — |
| `zustand-state-management` | — | not inspected | — | Unverified | a store's lifecycle: persistence, migrations, devtools | — |
| `zustand-patterns` | — | not inspected | — | Unverified | cross-store work | — |
| `yjs` | — | not inspected | — | Unverified | the shared document's model: `Y.Map`, `Y.Array` | — |
| `yjs-best-practices` | — | not inspected | — | Unverified | awareness, undo scope, and what must never be shared | — |
| `websocket-engineer` | — | not inspected | — | Unverified | the server side of the socket: reconnect, backoff, presence | — |
| `api-error-design` | — | not inspected | — | Unverified | the shape of an error the API returns | — |
| `error-handling-patterns` | — | not inspected | — | Unverified | where a failure is caught, retried or surfaced | — |
| `doc-coauthoring` | — | not inspected | — | Unverified | writing a document in passes: outline, draft, critique | — |
| `ln-114-frontend-docs-creator` | — | not inspected | — | Unverified | a page about a component or a feature | — |
| `ln-115-devops-docs-creator` | — | not inspected | — | Unverified | deploy, CI and environment pages | — |
| `ln-120-reference-docs-creator` | — | not inspected | — | Unverified | reference pages: an API surface, options, tables of facts | — |
| `ln-130-tasks-docs-creator` | — | not inspected | — | Unverified | runbooks and checklists someone executes | — |
| `ln-140-test-docs-creator` | — | not inspected | — | Unverified | what a suite covers, and why | — |
| `scheduling-and-queue` | [social-media-skills/skills](https://github.com/social-media-skills/skills) | [SKILL.md](https://github.com/social-media-skills/skills/blob/main/skills/scheduling-and-queue/SKILL.md) | `npx skills add https://github.com/social-media-skills/skills --skill scheduling-and-queue` | Rejected | scheduling and publishing **social media** posts through WoopSocial — not applicable: this app schedules no social content and has no connected-account surface. Its one transferable rule is already this repo's: never take a side-effectful action without showing exactly what will happen | — |
| `platform-encryption-configure` | [forcedotcom/sf-skills](https://github.com/forcedotcom/sf-skills) | [SKILL.md](https://github.com/forcedotcom/sf-skills/blob/main/skills/platform-encryption-configure/SKILL.md) | `npx skills add https://github.com/forcedotcom/sf-skills --skill platform-encryption-configure` | Rejected | Salesforce Platform Encryption — not applicable: this repository is Express and MongoDB, with no Salesforce surface | — |
| `popups` | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | [SKILL.md](https://github.com/coreyhaines31/marketingskills/blob/main/skills/popups/SKILL.md) | `npx skills add https://github.com/coreyhaines31/marketingskills --skill popups` | Rejected | popup, modal and banner conversion work — not applicable yet: no popups, no email capture, no CRO experiments in `client/`. Revisit if a waitlist or announcement surface is added | — |

## What is still Unverified, and how to close it

Twenty-three rows are catalogued but not read. Their sources live in the skills
registry each agent installs for itself, not in this repository.

Three ways to close one, in order of trust:

1. **The file your agent installed** — `~/.claude/skills/<name>/SKILL.md` (or
   wherever `npx skills add` wrote it). That is the copy the agent actually
   reads, so it beats anything on GitHub.
2. **The vendor's own repository**, named in the row once confirmed.
3. **A copy somewhere else** — readable, but a different document until someone
   confirms the version. Mark it `Verified` only after that.

`missing-skill-sources.md`, delivered with an earlier change, lists what a GitHub
code search turned up for each one.

## Installing them all

The rows already carry the command, so the installer reads this table instead of
keeping a second list:

```bash
node scripts/install-skills.mjs                 # dry run: prints the plan
node scripts/install-skills.mjs --run           # installs the Verified ones
node scripts/install-skills.mjs --run --global  # into the user-level skills dir
node scripts/install-skills.mjs --only impeccable --only zustand --run
node scripts/install-skills.mjs --list          # names only
```

It installs `Verified` rows only. A `Rejected` row is not adopted, and an
`Unverified` one has no command worth trusting — both are listed as skipped with
the reason. A skill that is already on disk is not reinstalled; `npx skills
update` is the verb for refreshing one.

Every install is **checked on disk** afterwards. The CLI has exited 0 without
writing anything, so a skill counts as installed only when its directory exists;
otherwise the run says `NOT installed` and exits non-zero. What lands
(`.claude/`, `.agents/`, `agent/`, `skills-lock.json`) is git-ignored — the
registry is the pin, the checkout is a cache.

## Adding a row

1. Find the skill: `https://www.skills.sh/?q=<skill-name>` lists most of them, and
   the repository's own `skills/` folder is the authority when it does not.
2. Read the skill's own `SKILL.md` first — not its description, not this table.
   If it is not installed, read it from GitHub: the raw URL is
   `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/<path>/SKILL.md`.
3. Add the row here with the repository URL, the direct `SKILL.md` link you
   actually opened, the install command, and what you read in the Owns column.
4. Add the matching row to `AGENTS.md` §7, with the case it must **not** be used
   for. A row without that boundary is the row that gets misused.
5. Run `node scripts/check-agents-skills.mjs --strict`.
