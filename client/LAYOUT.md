# Kanban-Collab Workspace Layout Architecture

This document defines the layout engine and windowing architecture of `kanban-collab`, modeled after desktop IDEs (Antigravity, VS Code, JetBrains).

---

## 1. The Layout Tree (Hierarchical Split Graph)

Desktop applications avoid flat multi-split layouts because resizing one pane would inadvertently steal space from unrelated panels. Instead, the workspace is structured as a **recursive binary split tree**:

```
App Window (Root Horizontal Split)
├── Left Rail / Sidebar (220px - 420px)          [SidebarPanelLayout.tsx]
├── Resize Sash (Vertical)                       [Separator: 16px hit target]
└── Main Area (Flex Container)                   [MainPanelLayout.tsx]
    └── Horizontal Split                         [Group id="main-layout"]
        ├── Center Workspace (Flex Remainder)    [CentrePanelLayout.tsx]
        │   └── Vertical Split                   [Group id="centre-vertical-group"]
        │       ├── Primary Canvas / Editor      [Panel id="centre-main-board"]
        │       ├── Resize Sash (Horizontal)     [Separator: 16px hit target]
        │       └── Bottom Console / Terminal    [Panel id="centre-bottom-terminal"]
        ├── Resize Sash (Vertical)               [Separator: 16px hit target]
        └── Right Auxiliary Sidecar (320px–600px)[RightPanelLayout.tsx]
```

### Why Two Nested Groups Instead of One?
1. The **Outer Group** divides the window into `sidebar | main`.
2. The **Inner Group** divides `main` into `centre | right`.
3. **Isolation Principle**: Dragging the left sidebar divider reallocates width strictly between the sidebar and the main area—the right sidecar's pixel width remains untouched.

---

## 2. Metrics & Panel Constraints

All dimensions are maintained in **pixels** in `lib/shellLayout.ts` and translated to percentages at the edge:

| Pane | Min (px) | Default (px) | Max (px) | Collapsed (px) | Resize Behavior |
|---|---|---|---|---|---|
| **Left Rail (Sidebar)** | 220 | 280 | 420 | 72 (Icon strip) / 0 | `preserve-pixel-size` |
| **Center (Board / Editor)** | 420 | Remainder | 100% | 0 | `preserve-relative-size` |
| **Right Sidecar (Auxiliary)** | 320 | 420 | 600 (soft) | 0 | `preserve-pixel-size` |
| **Bottom Console (Terminal)** | 120 | 240 | 500 | 0 | `preserve-pixel-size` |

### Left Panel Continuous Draggable Range ({minWidth to maxWidth})
- **Continuous Dragging**: The Left Rail dragging is strictly bounded between **220px (`minWidth`)** and **420px (`maxWidth`)** without discrete snapping steps or unexpected collapsing during pointer interaction.
- **Dedicated Resize Sash**: Positioned at the right edge of the left panel with 16px interactive hit-box, gradient glow on drag, and keyboard arrow step support (`aria-valuenow`, `aria-valuemin="220"`, `aria-valuemax="420"`).

---

## 3. Surface & Interaction Model

### 1. Depth is a Hairline (No Drop Shadows)
Per `DESIGN.md`:
- Panes are separated by a 1px border (`--hairline`).
- Under hover, the divider darkens to `--hairline-strong`.
- When actively dragged or focused via keyboard, the divider develops a soft 7px gradient glow behind the line (`data-[separator=active]:before:opacity-60`).

### 2. Hit Targets (`resizeTargetMinimumSize`)
- Visually, dividers are 1px wide.
- Interactively, the grab target is expanded to **16px** (fine/pointer) and **28px** (coarse/touch) using an invisible pseudo-element to guarantee easy grabbing without clunky visual chrome.

### 3. Pointer Capture & Canvas Shielding
- During an active drag, the sash captures pointer events (`setPointerCapture`).
- Child surfaces (Monaco editors, WebGL canvases, board cards) receive `pointer-events: none` and `user-select: none` via `data-[separator=active]` to prevent cursor hijacking.

---

## 4. State Management (One Writer Rule)

### Intent vs. Derived Layout
- **Persisted Intent**: We store only what the user deliberately chose (`sidebarMode`, `sidebarWidth`, `rightPanelMode`, `rightPanelWidth`, `terminalOpen`).
- **Never Persist Transient States**: Intermediate mouse drag coordinates and hover glances are never written to persistent storage (`localStorage`).
- **Single Source of Truth**: Layout commits flow through `useLayoutShellStore` and `useAppConfig`.

---

## 5. Right Auxiliary Sidecar Capabilities

The Right Auxiliary Sidecar (`RightPanel.tsx`) functions as an IDE inspector with multi-tab support:

1. **Review Tab (Git Changes & Live Diff)**:
   - Branch status (`Uncommitted`) and diff statistics (`+N -M`).
   - One-click `Commit` workflow.
   - Master-detail view: Changes file tree on the right, line-by-line syntax-styled diff on the left.
2. **Swarm Tab (Multi-Agent Swarm)**:
   - Real-time worker roster, agent states (`working`, `waiting`), briefs, and timeline.
3. **Inspector Tab**:
   - Card details, properties, labels, checklists, and activity log.
4. **Code / File Tab**:
   - In-app file viewer with syntax highlighting and readouts.

---

## 6. Keyboard Shortcuts

| Shortcut | Scope | Description |
|---|---|---|
| `⌘B` / `Ctrl+B` | Global | Toggle Left Sidebar (Open ↔ Hidden) |
| `⇧⌘B` / `Ctrl+Shift+B` | Global | Collapse Left Sidebar to 72px Icon Strip |
| `⌘J` / `Ctrl+J` | Global | Toggle Right Auxiliary Sidecar |
| `⇧⌘J` / `Ctrl+Shift+J` | Global | Expand Right Sidecar to Full Width (`remaining`) |
| `⌘\`` / `Ctrl+\`` | Global | Toggle Bottom Terminal / Console Panel |
| `⌘K` / `Ctrl+K` | Global | Quick Open / Universal Search |
