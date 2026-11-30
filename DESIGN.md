[---
version: alpha
name: Kanban Collab
description: A dense, two-theme work surface for real-time collaborative Kanban boards. Colour is information, never decoration; depth comes from a hairline; one accent, spent carefully.
themes:
  default: dark
  alternate: light
  switch: '.light on <html>'
colors:
  bg-root: 'rgb(0, 0, 0)'
  bg-surface: 'rgb(20, 20, 21)'
  bg-card: 'rgb(26, 26, 28)'
  bg-elevated: 'rgb(40, 40, 42)'
  bg-hover: 'rgba(255, 255, 255, 0.1)'
  bg-active: 'rgba(255, 255, 255, 0.15)'
  tint-2: 'rgba(255, 255, 255, 0.03)'
  tint-3: 'rgba(255, 255, 255, 0.04)'
  tint-4: 'rgba(255, 255, 255, 0.05)'
  tint-5: 'rgba(255, 255, 255, 0.06)'
  tint-6: 'rgba(255, 255, 255, 0.07)'
  tint-8: 'rgba(255, 255, 255, 0.09)'
  tint-10: 'rgba(255, 255, 255, 0.11)'
  tint-15: 'rgba(255, 255, 255, 0.16)'
  border: 'rgba(255, 255, 255, 0.1)'
  border-strong: 'rgba(255, 255, 255, 0.18)'
  border-subtle: 'rgba(255, 255, 255, 0.06)'
  hairline: 'rgba(255, 245, 235, 0.12)'
  hairline-strong: 'rgba(255, 245, 235, 0.18)'
  accent: 'rgb(255, 228, 180)'
  accent-soft: 'rgba(255, 224, 178, 0.14)'
  accent-fill: 'rgba(124, 45, 18, 0.4)'
  brand: '#ff6b35'
  brand-hover: '#ff814f'
  brand-active: '#e95725'
  brand-muted: 'rgba(255, 107, 53, 0.1)'
  brand-border: 'rgba(255, 107, 53, 0.3)'
  link: '#3b82f6'
  text-primary: 'rgb(245, 245, 245)'
  text-soft: 'rgb(210, 204, 204)'
  text-secondary: 'rgb(175, 175, 175)'
  text-muted: 'rgb(140, 140, 140)'
  text-subtle: 'rgb(90, 90, 90)'
  solid-bg: 'rgb(255, 255, 255)'
  solid-bg-hover: 'rgb(220, 220, 220)'
  solid-text: 'rgb(10, 10, 10)'
  on-color: 'rgb(10, 10, 10)'
  inverse-bg: 'rgb(245, 245, 245)'
  inverse-text: 'rgb(10, 10, 10)'
  inverse-border: 'rgba(0, 0, 0, 0.12)'
  inverse-accent: 'rgb(146, 64, 14)'
  glass: 'rgba(13, 13, 13, 0.72)'
  scrim: 'rgba(0, 0, 0, 0.55)'
  scrollbar-thumb: '#292929'
  scrollbar-thumb-hover: '#3a3a3a'
  success: '#35d399'
  warning: '#f5b84b'
  danger: '#f16b7a'
  auth: '#2563eb'
  auth-ink: '#ffffff'
  unread-dot: 'rgb(59, 130, 246)'
light:
  bg-root: 'rgb(250, 250, 250)'
  bg-surface: 'rgb(255, 255, 255)'
  bg-card: 'rgb(255, 255, 255)'
  bg-elevated: 'rgb(255, 255, 255)'
  bg-hover: 'rgba(0, 0, 0, 0.1)'
  bg-active: 'rgba(0, 0, 0, 0.15)'
  tint-2: 'rgba(0, 0, 0, 0.03)'
  tint-3: 'rgba(0, 0, 0, 0.04)'
  tint-4: 'rgba(0, 0, 0, 0.05)'
  tint-5: 'rgba(0, 0, 0, 0.06)'
  tint-6: 'rgba(0, 0, 0, 0.07)'
  tint-8: 'rgba(0, 0, 0, 0.09)'
  tint-10: 'rgba(0, 0, 0, 0.11)'
  tint-15: 'rgba(0, 0, 0, 0.16)'
  border: 'rgba(0, 0, 0, 0.1)'
  border-strong: 'rgba(0, 0, 0, 0.18)'
  border-subtle: 'rgba(0, 0, 0, 0.06)'
  hairline: 'rgba(60, 30, 10, 0.12)'
  hairline-strong: 'rgba(60, 30, 10, 0.22)'
  accent: 'rgb(146, 64, 14)'
  accent-soft: 'rgba(146, 64, 14, 0.1)'
  accent-fill: 'rgba(146, 64, 14, 0.16)'
  brand: '#c2410c'
  brand-hover: '#9a3412'
  brand-active: '#7c2d12'
  brand-muted: 'rgba(194, 65, 12, 0.1)'
  brand-border: 'rgba(194, 65, 12, 0.32)'
  text-primary: 'rgb(26, 26, 26)'
  text-soft: 'rgb(56, 56, 56)'
  text-secondary: 'rgb(90, 90, 90)'
  text-muted: 'rgb(120, 120, 120)'
  text-subtle: 'rgb(165, 165, 165)'
  solid-bg: 'rgb(10, 10, 10)'
  solid-bg-hover: 'rgb(38, 38, 38)'
  solid-text: 'rgb(250, 250, 250)'
  inverse-bg: 'rgb(17, 17, 17)'
  inverse-text: 'rgb(250, 250, 250)'
  inverse-border: 'rgba(255, 255, 255, 0.14)'
  inverse-accent: 'rgb(255, 224, 178)'
  glass: 'rgba(255, 255, 255, 0.72)'
  scrim: 'rgba(0, 0, 0, 0.35)'
  on-color: 'rgb(10, 10, 10)'
  scrollbar-thumb: '#d4d4d4'
  scrollbar-thumb-hover: '#b4b4b4'
  success: '#047857'
  warning: '#a16207'
  danger: '#be123c'
  auth: '#1d4ed8'
  auth-ink: '#ffffff'
  link: '#2563eb'
  unread-dot: 'rgb(59, 130, 246)'
typography:
  font-ui:
    fontFamily: "\"Inter Variable\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
  font-display:
    fontFamily: "\"Plus Jakarta Sans Variable\", ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif"
  font-mono:
    fontFamily: "\"JetBrains Mono Variable\", ui-monospace, SFMono-Regular, Menlo, monospace"
  display-lg:
    fontFamily: '{typography.font-display.fontFamily}'
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: '-0.02em'
  headline-lg:
    fontFamily: '{typography.font-display.fontFamily}'
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: '-0.02em'
  headline-md:
    fontFamily: '{typography.font-display.fontFamily}'
    fontSize: 19px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: '-0.01em'
  title-lg:
    fontFamily: '{typography.font-ui.fontFamily}'
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 22px
  title-md:
    fontFamily: '{typography.font-ui.fontFamily}'
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 20px
  body-lg:
    fontFamily: '{typography.font-ui.fontFamily}'
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: '{typography.font-ui.fontFamily}'
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: '{typography.font-ui.fontFamily}'
    fontSize: 12.5px
    fontWeight: '400'
    lineHeight: 18px
  label-mono:
    fontFamily: '{typography.font-mono.fontFamily}'
    fontSize: 9px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: '0.14em'
    textTransform: uppercase
rounded:
  none: 0px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  2xl: 16px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  control-height: 36px
  row-height: 32px
  icon-button: 32px
  rail-width: 256px
  rail-collapsed: 72px
  navbar-height: 56px
motion:
  duration-fast: 150ms
  duration-base: 200ms
  duration-slow: 300ms
  ease-standard: ease
  ease-out: ease-out
  reveal-grow: 1200ms
  reveal-collapse: 900ms
  reveal-curve-grow: 'cubic-bezier(0.22, 1, 0.36, 1)'
  reveal-curve-collapse: 'cubic-bezier(0.6, 0, 0.4, 1)'
  # Proposed tokens: each needs a matching entry in `client/src/index.css`
  # (`@theme`) before use.
  ease-in-out: 'cubic-bezier(0.4, 0, 0.2, 1)'
  ease-settle: 'cubic-bezier(0.34, 1.3, 0.64, 1)'
  press-scale: 0.97
  press-duration: 100ms
  feedback-shake: 240ms
components:
  button-solid:
    backgroundColor: '{colors.solid-bg}'
    textColor: '{colors.solid-text}'
    typography: '{typography.body-lg}'
    rounded: '0px 8px 0px 8px'
    height: 36px
    padding: 0 16px
  button-solid-hover:
    backgroundColor: '{colors.solid-bg-hover}'
  button-outline:
    backgroundColor: transparent
    textColor: '{colors.text-soft}'
    typography: '{typography.body-lg}'
    rounded: '8px 0px 8px 0px'
    height: 36px
    padding: 0 16px
    borderColor: '{colors.hairline-strong}'
  button-ghost:
    backgroundColor: transparent
    textColor: '{colors.text-secondary}'
    typography: '{typography.body-md}'
    rounded: '{rounded.lg}'
    height: 32px
    padding: 0 10px
  button-ghost-hover:
    backgroundColor: '{colors.tint-4}'
    textColor: '{colors.text-primary}'
  button-danger:
    backgroundColor: transparent
    textColor: '{colors.danger}'
    typography: '{typography.body-lg}'
    rounded: '{rounded.lg}'
    height: 36px
    padding: 0 16px
    borderColor: '{colors.danger}'
  icon-button:
    backgroundColor: transparent
    textColor: '{colors.text-muted}'
    rounded: '{rounded.lg}'
    width: 32px
    height: 32px
  icon-button-hover:
    backgroundColor: '{colors.tint-4}'
    textColor: '{colors.text-primary}'
  theme-swatch-active:
    backgroundColor: '{colors.tint-10}'
    textColor: '{colors.accent}'
    rounded: '{rounded.full}'
    width: 24px
    height: 24px
  segmented-control:
    backgroundColor: '{colors.tint-3}'
    textColor: '{colors.text-secondary}'
    rounded: '{rounded.full}'
    borderColor: '{colors.hairline}'
    padding: 2px
  segmented-active:
    backgroundColor: '{colors.accent-fill}'
    textColor: '{colors.accent}'
    typography: '{typography.body-sm}'
  chip:
    backgroundColor: '{colors.tint-4}'
    textColor: '{colors.text-soft}'
    typography: '{typography.label-mono}'
    rounded: '{rounded.full}'
    borderColor: '{colors.hairline}'
    padding: 2px 10px
  input-field:
    backgroundColor: transparent
    textColor: '{colors.text-primary}'
    typography: '{typography.body-lg}'
    rounded: '{rounded.lg}'
    height: 36px
    padding: 0 12px
    borderColor: '{colors.hairline}'
  input-field-focus:
    borderColor: '{colors.hairline-strong}'
  input-placeholder:
    textColor: '{colors.text-subtle}'
  card:
    backgroundColor: '{colors.bg-card}'
    textColor: '{colors.text-primary}'
    rounded: '{rounded.lg}'
    padding: 12px
    borderColor: '{colors.hairline}'
  popover:
    backgroundColor: '{colors.bg-root}'
    textColor: '{colors.text-soft}'
    rounded: '{rounded.xl}'
    padding: 4px
    borderColor: '{colors.hairline-strong}'
  menu-item:
    backgroundColor: transparent
    textColor: '{colors.text-soft}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.md}'
    height: 32px
    padding: 0 10px
  menu-item-hover:
    backgroundColor: '{colors.tint-4}'
    textColor: '{colors.text-primary}'
  dialog:
    backgroundColor: '{colors.bg-root}'
    textColor: '{colors.text-primary}'
    rounded: '{rounded.2xl}'
    padding: 24px
    borderColor: '{colors.hairline}'
    width: 448px
  dialog-backdrop:
    backgroundColor: '{colors.scrim}'
    blur: 4px
  tooltip:
    backgroundColor: '{colors.inverse-bg}'
    textColor: '{colors.inverse-text}'
    typography: '{typography.body-sm}'
    rounded: '{rounded.md}'
    borderColor: '{colors.inverse-border}'
    padding: 4px 8px
  avatar:
    backgroundColor: '{colors.tint-8}'
    textColor: '{colors.on-color}'
    rounded: '{rounded.full}'
    size: 24px
  navbar:
    backgroundColor: '{colors.glass}'
    textColor: '{colors.text-primary}'
    height: 56px
    blur: 12px
  rail:
    backgroundColor: '{colors.bg-root}'
    textColor: '{colors.text-soft}'
    width: 256px
    borderColor: '{colors.hairline}'
  toast:
    backgroundColor: '{colors.bg-elevated}'
    textColor: '{colors.text-primary}'
    typography: '{typography.body-md}'
    rounded: '{rounded.xl}'
    padding: 16px
    borderColor: '{colors.hairline}'
  toast-auth:
    backgroundColor: '{colors.auth}'
    textColor: '{colors.auth-ink}'
    typography: '{typography.body-md}'
    rounded: '{rounded.xl}'
    padding: 16px
    borderColor: '{colors.auth}'
  skeleton:
    backgroundColor: '{colors.tint-6}'
    rounded: '{rounded.md}'
---

## Overview

This document describes the visual language of the Kanban Collab client: a dense, two-theme work surface for boards that several people edit at the same time. It follows the shape of the [Ant Design DESIGN.md](https://github.com/ant-design/ant-design/blob/master/DESIGN.md) — tokens first, in machine-readable front matter, then the reasoning behind them — because a token list without the rules that govern it is a palette, not a system.

The product is an operational tool, not a marketing site. A user lives in it for hours: columns of cards, a rail of boards, a panel of live activity, cursors moving in real time. That context sets the whole visual language. Every decision below favours density, calm and legibility over expressiveness, and the two themes are first-class — a team can switch mid-session without the interface losing its meaning.

Dark is the default and lives on `:root`; light overrides it under `.light`. There is no `.dark` block, so each token has exactly one definition per theme. `npm run lint:colors` fails the build if a component hardcodes a colour instead of asking for a token.

## Values

Four values generate the rest of this document. When a case is not covered below, resolve it with these.

**Quiet surfaces.** The page is the page. Black in dark, paper in light, and nothing in between that is decorative. A panel, a row, a chip or a bar is a surface or a wash — never a colour. Meaning travels in ink, not in fills, so a board's identity colour appears as text and a hairline edge rather than a coloured block. A screen full of tinted panels reads as noise; a screen of hairlines reads as structure.

**One accent, spent carefully.** Orange is the brand, and it is 2.72:1 on the light page, so it cannot carry text there. It therefore exists as a *fill* for identity discs and as `--brand` text only where the contrast allows — and in light the token swaps to a deep amber that can. The cream accent (`--accent`) is the one highlight that works on black; in light it becomes the same deep amber. Nothing else in the system is allowed to be a colour.

**Depth is a hairline.** No shadows on cards, panels, popovers or menus. Separation comes from a one-pixel warm edge (`--hairline`) and, at most, one step of lightness. A shadow on a black page reads as grime, and a stack of soft shadows reads as a mockup rather than an application.

The toast and the tooltip are the two named exceptions: their `clip-path` shapes carry a shadow so the cut edge reads. Nothing else is.

**Small type, tight tracking.** Interface text runs 12.5–14px at 400–500 weight, headings 19–26px at 600–700 with negative tracking. Numbers, keycaps and micro-labels use the mono face at 9–10px, uppercase, widely tracked. This is a deliberate density choice: it fits a column of cards and a rail of boards on one screen without scrolling, which is the whole point of a board view.

## Colour

Two axes, and they never mix.

**Surfaces** are a ladder: `--bg-root` is the page and also every floating surface, then `--bg-surface`, `--bg-card`, `--bg-elevated` for panels that must lift. In dark the ladder climbs from pure black; in light the top three collapse to white and separation is carried entirely by hairlines. That is why no component may assume a background differs from its parent — the edge is the guarantee, not the fill.

**Washes** are white in dark and black in light, and they come in two strengths for two jobs. **Interaction** uses `--bg-hover` (10%) and `--bg-active` (15%) — deliberately louder than the scale, because a hover that has to be hunted for is not feedback. **Static** washes use the `--tint-N` scale (3% to 16%), where a component asks for a strength and the theme decides the direction: `--tint-4` is the workhorse at 303 call sites, `--tint-3` and `--tint-2` carry most of the rest. One class string works in both themes either way.

Two colours escape the system by design, and each has a written reason. The **hairline** is warm (`rgba(255,245,235,…)`) rather than neutral, so panels read as paper edges rather than as grid lines; it is not a brand colour, which is why it has its own token and its own value per theme. The **inverse** family exists for the tooltip, which flips: a light capsule on a dark page, a dark one on a light page, with `--inverse-accent` for the highlighted phrase so it does not vanish into the capsule.

Status colour (`--success`, `--warning`, `--danger`) is text and border only. A failed field is a `--danger` edge and a `--danger` message underneath — never a red-filled input.

## Typography

Three faces, three jobs. **Inter** carries the interface (12.5–14px): it is
drawn for small screen text, and its narrower set fits more cards in a column
than a wide geometric sans does. **Plus Jakarta Sans** is for headings only
(19–26px), where its personality shows and its width costs nothing. **JetBrains
Mono** is reserved for numbers, keys, timestamps and micro-labels. All three ship
as dependencies (`@fontsource-variable/*`, imported in `main.tsx`) and are bound
to `font-sans`, `font-display` and `font-mono` by the `@theme` block in
`styles/theme.css`, so no font is fetched from a CDN. A fourth family needs a
reason in the PR. Body copy never uses the mono face or the display face. Numeric
columns get `tabular-nums` so a live counter does not shuffle sideways as it
counts. Inputs are 16px below `sm` (`change-rules.md` §5) even though the desktop
recipe is 14px, or iOS zooms on focus.

The scale is deliberately short — five UI sizes and one mono size. A screen that needs a sixth is usually a screen that needs fewer things on it. Headings are tight (`-0.01em` to `-0.02em`) because at 19–26px the default spacing looks loose beside 12.5px body text.

## Shape

Radius encodes what a thing is, not how big it is:

- Controls, rows, fields, cards: `rounded-lg` (8px).
- Panels, popovers, menus, toasts: `rounded-xl` (12px).
- Dialogs: `rounded-2xl` (16px).
- Avatars, dots, chips, segmented controls: full circle.
- Primary and secondary buttons: an asymmetric cut — `rounded-none rounded-tr-lg rounded-bl-lg`, mirrored for the outline variant. It is the one decorative gesture in the system, and it appears exactly twice.

## Motion

Motion answers a question or it does not ship. Colour, hover and focus transitions start at 150ms on `ease`; layout shifts and widths at 200ms on `ease-out`; menus and popovers at 150–200ms as opacity plus a 2px translate. **Those are where to start, not where to stop**: a duration is the component's call, and there is no floor or ceiling here to hold it to. A skill may set its own set — say which one in the report (`AGENTS.md` §7). Nothing scales on entry — scaled text reads as a zoom bug.

Animate `transform`, `opacity`, `width`, `max-height` and `clip-path`. Never animate `box-shadow`. Every transition carries `motion-reduce:transition-none`, and the whole system degrades to instant under `prefers-reduced-motion`.

**One reduced-motion switch.** `MotionConfig reducedMotion="user"` wraps the router in `app/App.tsx`, so every framer-motion transform and layout animation is dropped for a reader who asked for none, while opacity steps stay. Components that animate imperatively (`BoardDragDemo`) check the same media query and show their poster instead of their loop.

**The marketing layer.** The public pages share four primitives in `features/marketing/motion/`: `Stagger` (the container that owns the timing), `Rise` (one item, entering on a shallow arc), `Press` (a control's wind-up and release) and the numbers in `motionTokens.ts`. They spend ten named principles, each with one home: squash and stretch and anticipation on a press (0.97 down, 1.015 on release), staging through a 60ms stagger, pose-to-pose from two named variants, follow-through on the settle spring, slow-in and slow-out on the 0.7s reveal curve, arcs on every entrance, a secondary action 140ms behind the primary one, snappy 150–200ms interactive timing, and feedback capped at 1.5% scale. A principle with no surface is decoration; `PRINCIPLES` in `motionTokens.ts` lists where each one is used, and its test fails if one loses its number.

**The drag demo** on the features page is authored, not automated: `BoardDragDemo` measures the card and the open slot with `getBoundingClientRect`, lifts the card into a ghost, and drives one arc with `animate()`. Nothing is hard-coded in pixels, it runs only while in view, and reduced motion gets the poster — the card already in Done, the toast on screen — as a still.

The one piece of choreography is the **theme reveal**: the class flip is wrapped in a View Transition and the snapshot is clipped to a circle centred on the control that was pressed. Going light, the new frame opens out of the button over 1200ms on `cubic-bezier(0.22, 1, 0.36, 1)`; going dark, the old frame closes back into it over 900ms on `cubic-bezier(0.6, 0, 0.4, 1)`. Both start and end at the button's own radius, so the two directions mirror each other. Two rules keep it honest: the origin is published as `--vt-x`, `--vt-y` and `--vt-seed` *before* the transition starts, so the incoming frame is already clipped on its first paint and the page never flashes whole; and a reveal that is still running is torn down rather than stacked, so a second press never leaves two irises fighting over the same snapshot. With no View Transitions support, or reduced motion, the theme changes with no animation at all.

## Motion principles

Ten principles of animation, each translated into what it may do in a dense work
surface. They are tools for the single rule above: **motion answers a question or
it does not ship.** A component picks at most two — and **a minor sub-component is
not counted**: an icon that rotates, a chevron that flips, a dot that pulses has its
own small motion, chosen for it, as long as it answers a question of its own and does
not compete with the region's focal animation. None overrides reduced motion,
and none carries information that is not also in text, colour or position.

| # | Principle | Here it means | Limit |
|---|---|---|---|
| 1 | Squash & stretch | A press: `scale(0.97)` for 100ms on `:active`, back on release. Controls only. | Never on entry (the rule above stands), never on a text-bearing surface mid-layout. |
| 2 | Anticipation | A 2px lift and the hairline firming up the instant a card is picked up, before it moves. | ≤ 100ms. Only for drag, delete and other moves a person might regret. |
| 3 | Staging the focus | One thing moves; the rest holds still. The new card, the remote cursor, the dialog over a scrim. | One focal animation per region at a time. A second one waits or is dropped. |
| 4 | Pose to pose | Write two states, `data-state="open\|closed"`, and let CSS interpolate. | No JS-driven per-frame interpolation. No keyframes where a transition will do. |
| 5 | Follow through | A dropped card or an arriving toast settles on `ease-settle` and stops. | Overshoot ≤ 2px or 4%. Drop and arrival only. |
| 6 | Slow in, slow out | Entering: `ease-out`. Leaving: `ease-in`. Travelling across the screen: `ease-in-out`. | `linear` only for a progress rail or a spinner. |
| 7 | Arcs | A card sent to a column more than one away follows a curve (translate on x with an offset ease on y). | Everything else is a straight line. The theme reveal is already an arc. |
| 8 | Secondary action | A count ticking while a card lands; a dot appearing on the rail. | One supporting motion per primary one. It never delays the primary, and it is never the only signal. |
| 9 | Snappy timing | Start at 100ms for feedback, 150ms for colour and hover, 200ms for layout. | None of those is a limit. The component decides its durations, and a skill may set them; what is not allowed is a duration nobody chose. |
| 10 | Exaggerated feedback | Make the *size* of a result larger, not its duration: a rejected field shakes ±4px. A save confirms on the button itself. | Always paired with the `--danger` edge and message. Under reduced motion, only the edge and the message remain. |

### The three numbers that are longer than the rest

Nothing here caps a transition, so these are not exceptions to a ceiling — they are
the longest durations in the tree, listed because a reader will meet them and
should know why each is long:

| Number | Where | Why it is allowed |
|---|---|---|
| 1200 / 900ms | the theme reveal | it is one gesture for the whole page, run on request, and nothing waits on it |
| 700ms | a marketing section arriving (`features/marketing/motion` → `DURATION.reveal`) | it is read once on the way past and never holds up an interaction; a 300ms band reads as a twitch at that size |
| 1400ms | the demo's pause on its payoff (`DURATION.hold`) | it is not a transition — it is how long a loop looks at the thing it just did |

A fourth number this long needs a row here before it ships — not because a limit
forbids it, but because the next reader should not have to guess why.

Two consequences worth stating. **Squash & stretch does not contradict "nothing
scales on entry":** it is feedback to an action, and an entry is not one. And
**exaggeration is about amplitude, not length:** a longer animation reads as
slower software, a larger one reads as a clearer answer.

A component that cannot say which question its motion answers has none.

The reference behind these ten is `Animation Principles - Deep Dive`
(`dylantarre/animation-principles`), which carries all twelve of Disney's
principles with their technical numbers. Two of them do not travel: *Solid
Drawing* and *Appeal* are about drawn form, and a work surface has neither. The
ten above are that reference translated into what this app may do — where the
two disagree, this table is the answer.

### Transitions.dev archetypes and timing tokens

The twelve transition archetypes from `transitions-dev` (`jakubantalik/transitions-dev`)
provide the canonical curves and durations for interface states. They enforce the 300ms ceiling
and provide semantic easing curves:

| Archetype | Timing & Curve | Here it means | Limit |
|---|---|---|---|
| **Card resize** | `300ms cubic-bezier(0.22, 1, 0.36, 1)` | Expanding/collapsing panels, accordions, detail panes. | Never tween width/height unbounded; clamp layout floors. |
| **Menu dropdown** | `250ms open / 150ms close cubic-bezier(0.22, 1, 0.36, 1)` | Anchored menus and contextual flyouts growing from trigger (`scale(0.97)` to `1`). | Fade + scale from origin; no slide from viewport edge. |
| **Modal dialog** | `250ms open / 150ms close cubic-bezier(0.22, 1, 0.36, 1)` | Center dialogs over scrim (`scale(0.96)` to `1` with opacity). | Exit is always faster than entrance. |
| **Panel reveal** | `300ms ease-out / 250ms ease-in` | Auxiliary sidecars and drawers sliding from screen edge. | `h-dvh` bounded; no body scroll unlock. |
| **Text states swap** | `200ms ease-out` | Text changing in place (e.g. Save → Saved, Copy → Copied) with `translateY(4px)` fade. | Only for inline status feedback. |
| **Number pop-in** | `250ms cubic-bezier(0.34, 1.45, 0.64, 1)` | Counters, task progress digits, badge counts ticking up/down. | Max ±6px vertical travel. |
| **Notification badge** | `260ms slide / 180ms pop` | Indicator dot or unread badge appearing on trigger. | Stagger: slide first, pop dot on arrival. |
| **Icon swap** | `150ms ease-out` | Icon toggles (e.g. eye/eye-off, check/copy, play/pause). | Scale `0.85` to `1` with opacity crossfade. |
| **Success check** | `250ms ease-out` | Checkmark stroke-draw and subtle scale bounce on task/action completion. | Auto-reverting or permanent state flag. |
| **Avatar group hover** | `150ms ease-out` | Horizontal avatar stacks or member chips lifting on hover (`translateY(-2px)`). | Distance falloff; siblings shift gently. |
| **Error state shake** | `200ms cubic-bezier(0.36, 0.07, 0.19, 0.97)` | Validation error / invalid input feedback (`translateX(±3px)`). | Always paired with `--danger` hairline and error text. |
| **Page / sub-view slide** | `200ms ease-out` | Moving between master/detail or step views in sidecar. | Horizontal travel ≤ 16px. |

### Component motion contract

Every interactive component must observe these six rules:
1. **No `transition-all`**: Name specific properties explicitly (`transition-colors`, `transition-opacity`, `transition-transform`, `transition-[width]`).
2. **Reduced motion mandatory**: Every transition MUST include `motion-reduce:transition-none`. Place it within the first 240 characters of `className` so static checkers verify it.
3. **Interactive state sextet (`button-states` & `vibrant`)**: A clickable control implements six complete states:
   - **Rest**: Base color, cursor pointer.
   - **Hover**: Subtle lightness/tint shift with smooth easing (`transition-colors duration-150`). Hover states must **never snap**.
   - **Active / Pressed**: Darker/active tint with tactile scale-down (`transform: scale(0.98)` or `scale(0.97)` for 100ms).
   - **Focus-Visible**: 2px visible `--accent` focus ring with `outline-offset: 2px` (no fill change).
   - **Disabled**: Low contrast (opacity 0.45), cursor `not-allowed`, pointer-events none.
   - **Loading**: Spinner or subtle shimmer, non-interactive.
   Classes are consolidated in `client/src/styles/buttons.css` (`.btn-polish`, `.btn-strip-item`) and `client/src/styles/menu.css` (`.menu-polish`, `.menu-polish-item`).
4. **Duration ceiling**: Interactive feedback is ≤ 150ms; layout transitions are ≤ 300ms.
5. **No animated box shadows**: Shadows are forbidden by design (`--hairline` defines depth); never animate `box-shadow`.
6. **Transitions-agent CI verification**: `npx transitions-agent` validates motion scores, detects snapping hover states, and catches overlays with missing enter/exit transitions. Pull requests are verified via `.github/workflows/transitions-agent.yml` and `.github/workflows/transitions-fix.yml`.

## Layout

Two layouts ship side by side, chosen by a flag (`?shell=1`, or `kanban.shell` in
localStorage; `?shell=0` overrides for a session). The old one is still the
default until the shell has run in the wild.

**The shell.** The rail, the board and the column are three panes of a resizable
group, and one writer decides their widths (`useShellLayout` →
`Group.setLayout()`). The numbers live in `lib/shellLayout.ts`: rail 220 / 280 /
420 with a 72px icon strip, a 420px board floor, column 320 / 420 / 600. A release
within 32px of a floor means the floor; past that a rail becomes the strip and a
column closes. The rail has three modes — `collapsed`, `expanded`, `hidden` — and
a hover preview is a flag, not a mode: it opens over the page at the width the
rail is stored at, reserves nothing, and ends 140ms after the pointer leaves it.
In `collapsed` mode (72px), the rail renders as a centered vertical dock strip:
top rounded pill capsule (`rounded-2xl border border-(--hairline) bg-(--bg-surface) p-1`)
holding the logo/expand button, middle navigation icons centered (40px touch targets,
`rounded-xl`, with active items in a soft highlight container `bg-(--tint-12) text-(--accent) border border-(--hairline-strong)`),
and a bottom group with a hairline divider, quick new-workspace `+` button, and avatar footer.
The navbar belongs to the board's column, fixed to the top and bounded by the two
pane widths; its surface is a gradient that fades upward rather than a border, and
at full width there is no bar. Dividers are hairlines: the column's edge is always
drawn, the rail's edge is not, and both grow a 2px gradient line under the pointer
or during a drag. The shell is exactly one viewport tall (`h-dvh`), so only the
board scrolls.

**The old layout.** A fixed rail on the left (240–420px, 288 by default, or a 72px
strip), a 56px navbar offset by the rail and the column, and one scrolling page.
The panes are `fixed` and driven by CSS variables. Below `md` the rail becomes a
sheet and the navbar keeps the menu affordance.

Content max-widths are per-route rather than global: a board is as wide as the viewport because columns are the unit of work, while settings and marketing pages cap at a reading width.

## Components

The recipes in the front matter are the contract. A few rules sit behind them.

**One solid button per screen.** The solid variant is the primary action and nothing else; beside it sits an outline, and everything else is ghost. A toolbar of three solid buttons has no primary action.

**Every icon-only control carries `aria-label` plus a tooltip with the same string.** The tooltip is not decoration; it is the label made visible.

**Floating surfaces are the page colour.** Popovers, menus and dialogs sit on `--bg-root` and are separated by a hairline. `--bg-elevated` exists but is not used for them: a grey panel on a black page reads as a different material rather than a layer.

**Toasts are the exception, and it is deliberate.** A toast arrives over content that is already in motion, so it has to read as a layer rather than as another page: `--bg-elevated` with five percent of the ink as a gradient across the top edge, and a hairline that is one step stronger than the card's. The gradient is what separates a panel from a slab at this size.

**Fields do not glow.** Focus firms the hairline from `--hairline` to `--hairline-strong` and nothing else — no orange halo, no ring. A label sits above at `text-sm font-medium`, a hint below at 11px muted, and an error replaces the hint in `--danger` with a `--danger` edge on the field.

**The active segment is the only filled control.** In a segmented control the selected option takes `--accent-fill` with `--accent` text — dark brown with cream, never orange.

**Chips keep their colour as text.** A label chip is a neutral `--tint-4` fill, a hairline edge, mono uppercase text. The card's identity colour is the text colour, not the background.

### Component creation law

Synthesised from `vercel-composition-patterns`, `ui-ux-pro-max`, `web-design-guidelines`, and `impeccable`:

1. **Compound components over boolean prop proliferation**:
   - Never add boolean flags (`isHeader`, `withFooter`, `showBadge`). Use compound parts (`Card`, `Card.Header`, `Card.Body`, `Card.Footer`).
   - Budget: Maximum **8 props** per component; maximum **400 lines** per file. Exceeding either requires splitting into sub-components.
2. **Direct imports over barrel files**:
   - Import directly from specific module paths. Do not route internal component dependencies through barrel index files.
3. **Touch and interaction floors**:
   - Minimum hit target of **44×44px** (`h-11` or padded click area) for touch safety.
   - 8px+ spacing between adjacent interactive controls.
4. **Keyboard accessibility and focus rings**:
   - Focus is never removed: use `focus-visible:border-(--link)` or `focus-visible:ring-1 focus-visible:ring-(--link)`.
   - Any non-native button element (`div`, `span` with `onClick`) must specify `role="button"`, `tabIndex={0}`, and handle `Enter` / `Space` keydown events.
5. **Icon-only controls**:
   - Must provide an explicit `aria-label` attribute AND wrap with a `Tooltip` carrying the exact same label string.
6. **Token-first styling**:
   - Only use Tailwind v4 theme tokens: `bg-(--bg-card)`, `text-(--text-primary)`, `border-(--hairline)`.
   - Never introduce hardcoded hex, rgb, hsl, or raw utility color values (`text-white`, `bg-blue-500`).
7. **Intent storage**:
   - One writer per piece of state. Never persist intermediate layout measurements or transient hover states.
8. **Feature folder structure and naming conventions (`react-folder-structure`)**:
   - Self-contained feature directory layout: `FeatureName.tsx` (root export), `types.ts` (local feature types), `components/` (sub-components), `shared/` (multi-use internal components), `hooks/` (feature hooks), and `stores/` (scoped feature stores).
   - Naming: `PascalCase.tsx` for components, `useCamelCase.ts` for hooks, `useCamelCaseStore.ts` for stores, `types.ts` for feature types, and `camelCase.ts` for utilities.
   - Named exports preferred. Direct imports (`@/`) rather than internal barrel re-exports.

## Toasts

A toast is the one surface with variants, because it carries a different job
depending on why it appeared. The tables that back them live beside the
component in `toasterVariants.ts`; the two facts both halves of the toast need —
the surfaces and the lifetimes — live in `lib/toastTokens.ts`, because the call
(`lib/toast.ts`) and the surface (`components/toaster/`) may not import each
other.

**Seven axes, not twenty props.** `Toaster` takes `appearance`, `layout`,
`behaviour`, `a11y`, `classNames`, `preset` and `id`. Everything painted is in
`appearance`, everything measured in `layout`, everything timed in `behaviour`,
every label in `a11y`. A new attribute is a field inside a group, so the API
cannot creep back over the eight-prop cap in `docs/change-rules.md` §3.

**Presets** — `default`, `quiet` (one visible toast, a `soft` fill, no dismiss
button, the moment lifetime), `assertive` (five visible, expanded, 8s), `auth` (the auth
tone at `lg`), `compact` (320px, tighter gap and offset). A preset is merged
*under* the explicit groups, never over them: a preset that could override what
the caller wrote would be a transient mode in a persisted key with a nicer name.

**Shape** — seventeen, in three families, and it is the tooltip's set minus the
ones that paint a colour. **Radius**: `default` `{rounded.xl}` (the card radius),
`sharp` 4px, `soft` 16px, `pill` full, `card` 20px, `glass` 16px plus a blur —
only `glass` blurs. **Silhouette**: `speech` (one square foot, pointing),
`tab` (square foot, rounded head), `squircle`, `chamfer` (corners cut with a clip
path), `ticket` (notched edges), `blob`. **Edge**: `dashed`, `double` (a ring
offset from the border), `keycap` (a 3px bottom edge), `sticker` (2px, tilted a
degree), `callout` (a 3px left edge in the text's own colour). The two clip-path
shapes also clip the shadow, as they do on a tooltip. The shape is the only
writer of the radius: the surface table deliberately carries no
`--border-radius`, so the two cannot disagree.

What is *not* here is the tooltip's colour-bearing shapes — `neon`, `gradient`,
`ink`, `paper`, `blueprint`, `terminal`, `badge`, `solid`, `outline`. On a toast
those are `tone` and `fill`, and a second way to say the same thing is how a
surface ends up with two writers.

**Size** — five steps of the type scale inside the bubble, title over
description: `xs` 11/10px, `sm` 12/11px, `md` 13/12px (the default), `lg` 15/13px,
`xl` 17/14px. The description is `--toast-description` at every size, which a
filling tone overrides; a description that competes with the title is a
paragraph, and a toast is not a place for one.

**The description is its own slot.** `appearance.description` takes `size` (a
step of its own, `xs`–`lg`, so a `lg` title can carry an `xs` footnote), `color`
(any token or CSS colour, written to `--toast-description`) and `lines` (the
tooltip's `maxLines`, carried as `--toast-lines` so the clamp follows the number
rather than a fixed class — `1` is a single line, and anything not positive or
absent is natural height). `ink` does
the same for the title: an explicit `--normal-text` for a colour the tone table
does not have. Both go through variables, never a generated class, because a
class built from a runtime string is never compiled.

**Tone** — the surface, and there are eleven. `auto` is the elevated panel above;
`neutral` is the same panel without the gradient. `brand`, `success`, `warning`,
`danger` and `info` fill with their token — the last four are the tooltip's tone
table, `info` on `--link`, which the toast had been missing while `toastInfo`
painted a plain panel. `muted` is the surface a toast takes when it should
recede: `--bg-surface` with a hairline, the inks the tooltip's `outline` variant
uses. `auth` is the blue that belongs to neither the accent nor the status set:
it marks a moment rather than a result — signing in, finishing onboarding — so it
fills the whole toast and dismisses faster than a success does. `accent` is the
one place the accent is allowed to fill, in the segmented control's pair
(`--accent-fill` with `--accent` text): a single "look here" that is not an error.
`inverse` is the tooltip's family — a light capsule on a dark page, a dark one on
a light page — for a toast that has to sit *above* a busy board rather than
beside it.

**Fill** — how hard a tone is applied, three strengths, each one a recipe this
document already had for something else:

| Fill | Recipe | Where it comes from |
|---|---|---|
| `solid` | the tone fills the surface | `button-solid`, the status buttons |
| `soft` | the tone tints the panel and edges it; the ink stays the page's | `chip`, `brand-muted` + `brand-border`, `accent-soft` |
| `outline` | no fill; the tone is only the edge | `button-danger`, the tooltip's `outline` |

Ten tones at three strengths is thirty surfaces — `auto` has no colour to
soften, so it stays the gradient panel at every strength — and it is one table
plus one function (`toneSurface`) rather than thirty rows. `solid` is the
default, so a tone alone keeps the surface it always had. `soft` and `outline`
deliberately leave the text in the page's ink: colour is information here — it
edges the surface and backs the icon, it does not become the text.

**A filled tone carries three inks, not one.** The title takes `--normal-text`,
the description `--toast-description`, the close glyph `--toast-close`, and a
tone that fills the surface sets all three — otherwise the description keeps the
page's grey and disappears into the fill. The ink on a status fill is
`--inverse-text`, not white: the status tokens are bright in the dark theme and
dark in the light one, and white on `--success` is 1.9:1 where the ink that flips
with them is 10.3:1. `auth` is the exception — a blue that wants white in both
themes.

**Width has four numbers, and each has one home.** `width` is sonner's `--width`
(380px by default). `mobileWidth` is the cap below sonner's own 600px breakpoint,
where it stops reading `--width` and gives each toast
`calc(100% - 2 × mobileOffset)`; the cap travels as `--toast-mobile-width`
because a class built by interpolation is never generated at build time.
`maxWidth` is a cap on top of either, and `minWidth` is the floor below which the
content wraps rather than shrinks — the one of the four that stops a narrow toast
from breaking a long word across three lines.

**Lifetimes** — one table, in ms: a success is read at a glance (3s), an error
has to be read *and* acted on (6s), a moment is briefest (2.5s), and the stack's
default is 4s. A per-toast duration still wins, and a per-toast `delay` holds the
toast back — 200ms is how a save that usually finishes in 40 stops flashing a
toast at all.

**Motion** — its own group, because `enter` and `exit` are separate decisions: a
stack that fades in and slides out is a normal thing to want, and one property
for both is the compromise that makes it impossible. `animation` takes a
shorthand string (`"fade"`) or the group — `enter`, `exit`, `duration` in ms,
`easing` as any CSS timing function, and `respectReducedMotion` (default on),
which adds `motion-reduce:!transition-none`. The four properties are `scale`
(transform and opacity together, the default), `fade`, `slide` and `none`; when
enter and exit differ they become state-scoped classes on sonner's own
`data-mounted` and `data-removed`, which is the only place those two can diverge.

**Progress** — `progress.visible` draws a rail along one edge of the toast, from
`--toast-progress`, `--toast-progress-thickness` and `--toast-progress-duration`.
It is the toast's own `::after`: no extra element, nothing long content can push
out of the bubble, and no second timer — the rail reads the same `duration` the
dismissal does, so the two cannot drift. `animated: false` leaves a still
hairline instead, for a toast that is a label rather than a countdown, and
`showOnLoading: false` hides it on a loading toast — which has no lifetime to
count down — off sonner's own `data-type="loading"`.

**The dismiss button sits inside the bubble.** Sonner anchors it to the outside
corner by default, floating on the page; here it is a flex child, so it is
centred for any content height, and ordered last so it stays at the right edge.
24px, `{rounded.md}`, no fill, no border: the glyph is the affordance, and the
hover tint is the only feedback.

**The action buttons are 44px tall below `sm` and 28px above it.** A toast with
"Undo" on it is the one control a thumb reaches for in a hurry, and
`docs/change-rules.md` §5.1 sets the touch floor at 44×44. The desktop height is
what the design asks for; both are one control.

**Per toast, not per stack.** A `Toaster` prop reaches every toast; `lib/toast.ts`
reaches one. `tone` and `fill`, `descriptionTone` (a warning line inside a
neutral toast — the tooltip's attribute of the same name), `icon` (a glyph for
one toast), `copyValue` (a Copy button, ignored when an `action` is set), `id`
(re-fire replaces instead of stacking), `preventDuplicate` (derives that id from
the kind and the message, so a poll that fails every tick is one error),
`action` and `cancel`, `dismissible`,
`closeButton`, `onDismiss`, `onAutoClose`, `toasterId` and `testId` live there.
`id` is what turns "Saving…" into "Saved" in place rather than into two toasts,
and `toastPromise` is the same idea for a whole async operation.

**One import for callers.** `useToast()` returns all seven calls as one object —
`toast.success`, `toast.error`, `toast.promise` — so a component imports the
thing it uses rather than remembering which of seven names to bring in, and a
later line that needs `toast.warning` costs no import change. The object is
built once at module scope and its signatures are `typeof` the library's own
functions, so it cannot drift from them. `lib/toast.ts` stays the place a
service imports from, because `hooks/` is above it in the import matrix.

## Responsive

`docs/change-rules.md` §5 is the gate: what fails the build, and what a reviewer
checks. This is the design half — where a layout may change shape, and what it
becomes at each step.

**Mobile first.** Every layout is written as the narrow one and gains columns at
`sm:`, `md:`, `lg:`. A `lg:` rule with nothing between it and mobile is the shape
that squeezes at 768px, and the middle surface is the one nobody opens and the
one this repo has already shipped broken.

**Four breakpoints, not six.** Tailwind's defaults are the whole vocabulary: `sm`
640, `md` 768, `lg` 1024, `xl` 1280. A fifth value means the content broke
somewhere the scale did not cover — fix the content, or say in the PR why this
one needs a step of its own.

**The sweep.** 320, 375, 768, 1024, 1280, 1440, 1920, 2560. Between two widths
that both look right there is a width that does not, so also open the widths
where this app changes shape: 700, 720, 920, 1024, 1280, 1920 (`AGENTS.md` §6).
The usual suspects are 640 and 768, because a library, a layout and a grid each
pick their own switch — sonner stops reading `--width` at 600, Tailwind's `sm` is
640, and the board's columns move at a third point.

**Eight checks, in this order.** Horizontal overflow, text overflow, navigation
transition, stacking order, media scaling, touch targets, whitespace balance,
primary action above the fold. They are ordered by how often each is the actual
bug, and all eight vary with width — the rest of accessibility does not, and
belongs in the audit that does not resize.

**Touch is a size, not a style.** 44×44 is the floor, `h-11` / `size-11`. The
toast's action buttons are 44 below `sm` and 28 above it; the close glyph is 24,
and that is a known gap rather than a precedent. Nothing may be revealed by
hover alone.

**Type does not scale with the viewport.** `clamp()` belongs to marketing
headlines, where a 40px jump is a composition. The app's dense surfaces keep
fixed steps — 12 / 13 / 15 inside a toast — because a board column that reflows
its type is a column that jitters while you drag.

**Height is `dvh`.** `100vh` is wrong on iOS, where the browser chrome lives
inside the viewport; anything pinned to the bottom also carries
`env(safe-area-inset-bottom)`.

**What a breakpoint may change:** column count, whether the rail is a drawer or a
strip, whether a panel sits beside or below, how dense a list is. **What it may
not change:** what a control does, where the primary action is, or which
information exists. A narrow screen is a smaller viewport, not a smaller feature
set.

## Accessibility

Measured against the page they sit on, in each theme:

| Token | Dark on black | Light on 250 | Use |
|---|---|---|---|
| `--text-primary` | 19.3:1 | 16.7:1 | Body and headings |
| `--text-soft` | 13.3:1 | 11.2:1 | Secondary body |
| `--text-secondary` | 9.6:1 | 6.6:1 | Supporting text |
| `--text-muted` | 6.3:1 | **4.23:1** | Meta text only in light — see below |
| `--text-subtle` | 3.0:1 | 2.4:1 | Placeholders and disabled only |
| `--accent` | 17.0:1 | 6.8:1 | Highlight phrase |
| `--brand` | 7.4:1 | 2.7:1 | Never text in light; the token swaps to `#c2410c` at 4.96:1 |

One known gap, stated plainly rather than glossed: **`--text-muted` misses AA in light at 4.23:1**, having been lifted to a comfortable 6.3:1 in dark. It is therefore safe for timestamps, counts and labels beside a stronger element, and not safe for a sentence a user has to read. Closing it means `rgb(115)` in the light block — 4.54:1 — which is a token change, not a component change, and the only reason it is still open is that it shifts the light theme's quiet grey a shade darker everywhere at once.

Focus is visible on every interactive element through a global `:focus-visible` ring, except fields, which use the border change described above. Dialogs trap focus, close on Escape and on a backdrop press, and restore focus to the trigger. Live regions announce board changes; the activity feed is a `log`, not a list.

## Adding to the system

A new component is added by writing its recipe into the front matter of this file first, then the component. If a value cannot be expressed with an existing token, the answer is a new token in `index.css` with a value in both themes — not a colour literal in a `className`. `npm run lint:colors` enforces the last part; the rest is review.

When this document and the code disagree, the code is right and this file is a bug worth a PR. `client/Design.md` remains the long-form reference: component-by-component recipes, the keyboard map, the copy rules and the ChaiUI alignment notes. This file is the summary a new contributor reads first, and the token list a tool can read.
](https://kanban-collab-client.onrender.com/workspaces/6a5e29c4907b1a38241358cf)
