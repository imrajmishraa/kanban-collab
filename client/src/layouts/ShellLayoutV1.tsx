import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { Group, Panel, Separator, type Layout } from "react-resizable-panels";

import RightPanel from "@/components/layout/RightPanel";
import DashboardNavbar from "@/components/sidebar/DashboardNavbar";
import DashboardSidebar from "@/components/sidebar/DashboardSidebar";
import { clampWidth } from "@/features/dashboard";
import { useAppConfig } from "@/stores/appConfig";
import { MOBILE_MAX_VIEWPORT } from "@/components/layout/panelMetrics";
import { SHELL, giveWay } from "@/lib/shellLayout";
import { v1ToLayout } from "@/layouts/v1Layout";
import { useLayoutShellStore } from "@/layouts/stores/layoutShellStore";
import { cancelClose, scheduleEnd, startPreview } from "@/layouts/railPreview";
import { useShellLayout } from "@/layouts/useShellLayout";
import { useShellShortcuts } from "@/layouts/useShellShortcuts";
import { useViewportWidth } from "@/features/dashboard";

interface ShellLayoutProps {
  children: ReactNode;
  /** Optional: the measured pane sizes, for a readout or a test. */
  onSizes?: (sizes: { left: number; centre: number; right: number }) => void;
}

/**
 * The shell as it first shipped: one component drawing all three panes.
 *
 * Kept because `?shell=0` still has to draw something, and because the split
 * version (`ShellLayout.tsx`) is the one that can be compared against it. Nothing
 * new should be added here.
 *
 * Grok-style three-region shell — see Layout.md.
 *
 * The layout is not written here. `computeLayout` decides the three widths from
 * what the reader chose, and `useShellLayout` applies them in one
 * `Group.setLayout()`. Nothing in this file calls `expand()`, `resize()` or
 * `collapse()`, and nothing infers a mode from a measured width: those four
 * writers racing each other is what the brief's F1–F4 were.
 *
 * Constraints are constant and permissive (`minSize={0}`, `maxSize="100%"`) on
 * purpose. The library can then always satisfy a request, and the floors (200px
 * rail, 400px board, 320px column) are the model's rules rather than a constraint
 * it silently fails to meet.
 */
export default function ShellLayout({ children, onSizes }: ShellLayoutProps) {
  useShellShortcuts();

  const viewport = useViewportWidth();
  /* Below 700 the rail does not exist and the column is a full-screen sheet:
     the shell is not the layout for a phone, so the page gets the window. */
  const phone = viewport < MOBILE_MAX_VIEWPORT;

  const railMode = useAppConfig((s) => s.appearance.sidebar.mode);
  const railPx = useAppConfig((s) => s.appearance.sidebar.width);
  const panelMode = useAppConfig((s) => s.layout.main.right.mode);
  const panelPx = useAppConfig((s) => s.layout.main.right.width);
  const level = useAppConfig((s) => s.layout.main.right.level);

  /*
   * The hover preview: a second sidebar outside the group, because a hidden rail is
   * a 0px pane and the pane's `overflow-hidden` would clip a preview inside it. The
   * timing (grace, cooldown, where to return to) lives in `railPreview.ts`, because the
   * navbar's icon starts a preview and the overlay ends it — two components, one
   * controller.
   */
  const hovering = useAppConfig((s) => s.appearance.sidebar.hovering);
  /* A preview is the pointer, not a mode: the reader's mode is untouched. */
  const previewing = hovering;
  const overlayRef = useRef<HTMLDivElement>(null);

  /*
   * The preview ends where the rail ends — decided from the pointer's position,
   * watched on the window rather than from `mouseleave` on an element.
   *
   * Element leave events are missed exactly when they matter: the overlay can
   * appear under a stationary pointer, a re-render replaces the node, and a
   * portaled panel can swallow the event on its way out. A global watcher with the
   * overlay's rect has no such holes, and it also covers the two ends no element
   * can see: the pointer leaving the window, and the window losing focus.
   */
  useEffect(() => {
    if (!previewing) return;

    let box = overlayRef.current?.getBoundingClientRect() ?? null;
    const measure = () => {
      box = overlayRef.current?.getBoundingClientRect() ?? null;
    };

    const inside = (x: number, y: number) =>
      !!box &&
      x >= box.left &&
      x <= box.right &&
      y >= box.top &&
      y <= box.bottom;

    const onMove = (event: MouseEvent) => {
      const overTrigger = (event.target as Element | null)?.closest?.(
        "[data-rail-trigger]",
      );

      if (inside(event.clientX, event.clientY) || overTrigger) cancelClose();
      else scheduleEnd();
    };

    const onWindowLeave = (event: MouseEvent) => {
      /* No `relatedTarget`: the pointer left the window, not one of its elements. */
      if (!event.relatedTarget) scheduleEnd();
    };

    window.addEventListener("mousemove", onMove, true);
    window.addEventListener("resize", measure);
    document.addEventListener("mouseleave", onWindowLeave);
    window.addEventListener("blur", scheduleEnd);

    return () => {
      window.removeEventListener("mousemove", onMove, true);
      window.removeEventListener("resize", measure);
      document.removeEventListener("mouseleave", onWindowLeave);
      window.removeEventListener("blur", scheduleEnd);
    };
  }, [previewing]);

  const commit = useLayoutShellStore((s) => s.commit);
  const setGroupPx = useLayoutShellStore((s) => s.setGroupPx);
  const setResizing = useLayoutShellStore((s) => s.setResizing);
  const resizing = useLayoutShellStore((s) => s.resizing);

  /*
   * The divider, as the old layout drew it: a hairline at rest, the link colour
   * under the pointer or the keyboard, and a grab area wider than the line. The
   * line is the element's own 1px; the grab area is a pseudo-element, so it costs
   * the panes no width.
   */
  const dividerClass = (open: boolean, restLine: boolean) =>
    open
      ? [
          "relative w-px shrink-0",
          /* The two dividers differ at rest: the column's edge is a hairline, the
             rail's edge is bare. Neither is drawn as a border — the line that
             appears is a 2px gradient that fades at both ends, and it is only
             there while the pointer is on the divider or the divider is being
             dragged. */
          restLine ? "bg-(--hairline)" : "bg-transparent",
          "after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] after:-translate-x-1/2",
          "after:bg-gradient-to-b after:from-transparent after:via-(--hairline-strong) after:to-transparent",
          "after:opacity-0 after:transition-opacity after:duration-150",
          "motion-reduce:after:transition-none",
          "hover:after:opacity-100 focus-visible:after:opacity-100 active:after:opacity-100",
          /* A drag that leaves the divider keeps the line: `active` is not reliable
             once the pointer travels, so the shell's own flag does it too. */
          "group-data-[resizing=true]:after:opacity-100",
          "before:absolute before:inset-y-0 before:-left-1 before:w-2 before:content-['']",
        ].join(" ")
      : "pointer-events-none w-0 shrink-0 overflow-hidden opacity-0";

  const state = useMemo(
    () => ({
      railOpen: railMode !== "hidden",
      railCollapsed: railMode === "collapsed",
      railPx,
      columnOpen: panelMode !== "off",
      columnPx: panelPx,
      fullWidth: level === "remaining",
    }),
    [level, panelMode, panelPx, railMode, railPx],
  );

  /* The commands need the group's width; the readout needs the pane sizes. */
  const report = useCallback(
    (width: number) => setGroupPx(width),
    [setGroupPx],
  );

  const {
    outerRef: groupRef,
    groupEl,
    edgeRef,
    onOuterChanged: onLayoutChanged,
    separatorProps,
    initial,
  } = useShellLayout({ state, commit, onWidth: report });

  /*
   * The panes' widths, kept as numbers because the bar is `fixed`: it has to know
   * where the centre column starts and ends, and those are live pixels, not the
   * old layout's CSS variables. Seeded from the first-frame defaults so the bar is
   * in the right place before the first measurement lands.
   */
  const [pane, setPane] = useState(() => ({
    left: initial.rail,
    right: initial.column,
  }));

  const onLayoutChange = useCallback(
    (layout: Layout) => {
      const width = groupEl.current?.clientWidth ?? 0;
      if (!width) return;

      const px = (id: string) => Math.round(((layout[id] ?? 0) / 100) * width);
      const next = {
        left: px("leftPanel"),
        centre: px("centreLayout"),
        right: px("rightPanel"),
      };

      setPane((current) =>
        current.left === next.left && current.right === next.right
          ? current
          : { left: next.left, right: next.right },
      );
      onSizes?.(next);

      /*
       * The library only resizes the two panes beside the divider it is moving, so
       * a drag that runs the board into its floor would just stop. While a divider
       * is held, the pane at the other end gives way instead — the model decides
       * how much, and the corrected layout goes back in one write. Reading it back
       * next frame finds nothing left to give, so this settles after one pass.
       */
      const edge = edgeRef.current;
      if (!edge) return;

      const given = giveWay(width, next, edge, state);
      if (!given) return;

      groupRef.current?.setLayout(v1ToLayout(width, given.left, given.right));
    },
    [groupEl, groupRef, edgeRef, state, onSizes],
  );

  if (phone) {
    return <div className="h-full min-h-0">{children}</div>;
  }

  return (
    <div
      className="flex h-dvh min-h-0 flex-col"
      style={
        {
          "--shell-rail": `${pane.left}px`,
          "--shell-column": `${pane.right}px`,
        } as CSSProperties
      }
    >
      <div
        ref={groupEl}
        className="group relative min-h-0 flex-1"
        data-resizing={resizing ? "true" : undefined}
      >
        <Group
          id="dashboard-shell"
          orientation="horizontal"
          className="h-full"
          groupRef={groupRef}
          onLayoutChange={onLayoutChange}
          onLayoutChanged={onLayoutChanged}
        >
          <Panel
            id="leftPanel"
            defaultSize={initial.rail}
            minSize={0}
            maxSize={SHELL.left.max}
            collapsible
            collapsedSize={0}
            className="min-w-0 overflow-hidden"
          >
            {state.railOpen && !previewing ? (
              <div
                className="panel-surface h-full"
                data-open={state.railOpen}
                /* Collapsed, the strip itself is the trigger: 72px of sidebar is what
                 the pointer lands on, so the handler has to be on its wrapper. */
                onMouseEnter={state.railCollapsed ? startPreview : undefined}
                onMouseLeave={state.railCollapsed ? scheduleEnd : undefined}
              >
                <DashboardSidebar
                  onToggle={() =>
                    useAppConfig
                      .getState()
                      .appearance.sidebar.setMode(
                        state.railOpen ? "hidden" : "expanded",
                      )
                  }
                  embedded
                />
              </div>
            ) : null}
          </Panel>

          <Separator
            {...separatorProps("left")}
            onPointerDown={() => {
              separatorProps("left").onPointerDown();
              setResizing(true);
            }}
            onPointerUp={() => setResizing(false)}
            className={dividerClass(state.railOpen, false)}
            /* Inline: `base.css` sets `cursor: pointer` unlayered, and unlayered CSS
               beats every Tailwind `@layer utilities` class. */
            style={{ cursor: state.railOpen ? "col-resize" : undefined }}
            disabled={!state.railOpen}
          />

          <Panel
            id="centreLayout"
            minSize={0}
            maxSize="100%"
            collapsible
            collapsedSize={0}
            className="min-w-0"
          >
            <main className="flex h-full flex-col overflow-y-auto scroll-smooth">
              {/* The bar belongs to the board's column, as it does in the old
                  layout: the rail and the column are its neighbours, not its
                  parents. It sticks to the top of this scroll container while its
                  own sentinel scrolls away, which is what turns on the blurred
                  background. */}
              <DashboardNavbar embedded />

              {/* `fixed` takes the bar out of the flow, so its height is reserved
                  here instead. */}
              <div className="flex-1 pt-12">{children}</div>
            </main>
          </Panel>

          <Separator
            {...separatorProps("right")}
            onPointerDown={() => {
              separatorProps("right").onPointerDown();
              setResizing(true);
            }}
            onPointerUp={() => setResizing(false)}
            className={dividerClass(state.columnOpen, true)}
            style={{ cursor: state.columnOpen ? "col-resize" : undefined }}
            disabled={!state.columnOpen}
          />

          <Panel
            id="rightPanel"
            defaultSize={initial.column}
            minSize={0}
            maxSize="100%"
            collapsible
            collapsedSize={0}
            className="min-w-0 overflow-hidden"
          >
            {state.columnOpen ? (
              <RightPanel
                appRailWidth={state.railOpen ? railPx : 0}
                embedded
                onResizeStart={() => setResizing(true)}
                onResizeEnd={() => setResizing(false)}
              />
            ) : null}
          </Panel>
        </Group>

        {previewing && (
          <div
            ref={overlayRef}
            className="panel-surface absolute inset-y-0 left-0 z-40"
            data-open
            /* The stored width, clamped — the same number `computeRail` gives the
               sidebar inside, so the box and its contents cannot disagree. */
            style={{ width: clampWidth(railPx) }}
          >
            <DashboardSidebar
              /* A click inside the preview pins what the reader is looking at. */
              onToggle={() => {
                /* A click inside the preview pins what the reader is looking at. */
                useAppConfig.getState().appearance.sidebar.openFromPreview();
              }}
              embedded
            />
          </div>
        )}
      </div>
    </div>
  );
}
