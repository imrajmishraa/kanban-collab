import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

import { Group, useIsResizing, type Layout } from "react-resizable-panels";

import DashboardSidebar from "@/components/sidebar/DashboardSidebar";
import {
  MainPanelLayout,
  PaneChromeContext,
  SidebarPanelLayout,
} from "@/components/layout/appLayout";
import { MOBILE_MAX_VIEWPORT } from "@/components/layout/panelMetrics";
import { clampWidth } from "@/features/dashboard";
import type { PaneChrome } from "@/components/layout/appLayout";
import { useAppConfig } from "@/stores/appConfig";
import { useLayoutShellStore } from "@/layouts/stores/layoutShellStore";
import { cancelClose, scheduleEnd } from "@/layouts/railPreview";
import { useShellLayout } from "@/layouts/useShellLayout";
import { useShellShortcuts } from "@/layouts/useShellShortcuts";
import { useViewportWidth } from "@/features/dashboard";

interface ShellLayoutProps {
  children: ReactNode;
  /** Optional: the measured pane sizes, for a readout or a test. */
  onSizes?: (sizes: { left: number; centre: number; right: number }) => void;
}

/**
 * The shell's engine, and nothing else.
 *
 * Two groups: the rail beside the main area, and inside `main` the board beside the
 * column. What is here: the outer group, the one writer that applies the model's
 * answer to both groups, the measured widths, and the preview overlay that has to
 * sit outside every group. What is not here: the panes — each draws its own `Panel`
 * and `Separator` in `components/layout/appLayout/` and knows nothing of its
 * neighbours.
 *
 * Nothing in this file calls `expand()`, `resize()` or `collapse()`, and nothing
 * infers a mode from a measured width: those four writers racing each other is what
 * the brief's F1–F4 were.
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
   * The hover preview: a second sidebar outside the groups, because a hidden rail is
   * a 0px pane and the pane's `overflow-hidden` would clip a preview inside it.
   */
  const previewing = useAppConfig((s) => s.appearance.sidebar.hovering);
  const overlayRef = useRef<HTMLDivElement>(null);

  /*
   * The preview ends where the rail ends — decided from the pointer's position,
   * watched on the window rather than from `mouseleave` on an element.
   *
   * Element leave events are missed exactly when they matter: the overlay can appear
   * under a stationary pointer, a re-render replaces the node, and a portaled panel
   * can swallow the event on its way out. A global watcher with the overlay's rect
   * has no such holes, and it also covers the two ends no element can see: the
   * pointer leaving the window, and the window losing focus.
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
  /* Two sources, one question: is a sash moving? Ours covers the column's own
     handle, the library's covers its separators — a union loses neither. */
  const libraryDragging = useIsResizing();
  const resizing = useLayoutShellStore((s) => s.resizing) || libraryDragging;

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

  const {
    outerRef,
    innerRef,
    groupEl,
    mainEl,
    sidebarRef,
    onOuterChanged,
    onInnerChanged,
    separatorProps,
    initial,
  } = useShellLayout({
    state,
    commit,
    onWidth: setGroupPx,
  });

  /*
   * The rail's state, applied by the library.
   *
   * `expanded` is `expand()`, `collapsed` is `collapse()` — both the library's, so
   * the width comes from its `minSize`/`maxSize`/`collapsedSize` and not from a
   * number we keep beside it. `hidden` renders no pane at all, which is the only
   * way a 0px rail and a 72px strip can both exist: one `collapsedSize` cannot be
   * two values.
   */
  useEffect(() => {
    const panel = sidebarRef.current;
    if (!panel) return;

    if (railMode === "collapsed") panel.collapse();
    else panel.expand();
  }, [railMode, sidebarRef]);

  /*
   * The rail's width in pixels, for the bar (`fixed`) and for the preview overlay.
   * Seeded from the first-frame default so it is in the right place before the first
   * measurement lands.
   */
  const [railPxLive, setRailPxLive] = useState(() => initial.rail);

  const onOuterLayout = (layout: Layout) => {
    const groupPx = groupEl.current?.clientWidth ?? 0;
    if (groupPx)
      setRailPxLive(Math.round(((layout.sidebar ?? 0) / 100) * groupPx));
    onSizes?.({
      left: railPxLive,
      centre: groupPx - railPxLive,
      right: 0,
    });
  };

  const chrome: PaneChrome = useMemo(
    () => ({
      initial,
      separatorProps,
      resizing,
      setResizing,
      mainEl,
      innerRef,
      sidebarRef,
      onInnerChanged,
    }),
    [
      initial,
      separatorProps,
      resizing,
      setResizing,
      mainEl,
      innerRef,
      sidebarRef,
      onInnerChanged,
    ],
  );

  if (phone) {
    return <div className="h-full min-h-0">{children}</div>;
  }

  return (
    <div
      className="flex h-dvh min-h-0 flex-col"
      style={
        {
          "--shell-rail": `${railPxLive}px`,
        } as CSSProperties
      }
    >
      <div
        ref={groupEl}
        className="group relative min-h-0 flex-1"
        data-resizing={resizing ? "true" : undefined}
      >
        <PaneChromeContext.Provider value={chrome}>
          <Group
            id="dashboard-shell"
            orientation="horizontal"
            className="h-full"
            groupRef={outerRef}
            /* The rail's divider: a live drag may run the board into its floor, and
               the column is what gives way. */
            onLayoutChange={(layout) =>
              onOuterLayout(layout as unknown as Layout)
            }
            onLayoutChanged={onOuterChanged}
            resizeTargetMinimumSize={{ fine: 16, coarse: 28 }}
            snapBehavior="on-release"
            /* We set the cursor inline, because `base.css` sets `cursor: pointer`
               unlayered and beats every utility class. */
            disableCursor
          >
            <SidebarPanelLayout />
            <MainPanelLayout>{children}</MainPanelLayout>
          </Group>
        </PaneChromeContext.Provider>

        {previewing && (
          <div
            ref={overlayRef}
            /* A preview is on the page while it is showing, so it wears the same
               open surface as an expanded rail. */
            className="panel-surface absolute inset-y-0 left-0 z-40"
            data-open
            /* The stored width, clamped — the same number `computeLayouts` gives the
               rail inside, so the box and its contents cannot disagree. */
            style={{ width: clampWidth(railPx) }}
          >
            <DashboardSidebar
              /* A click inside the preview pins what the reader is looking at. */
              onToggle={() =>
                useAppConfig.getState().appearance.sidebar.openFromPreview()
              }
              embedded
            />
          </div>
        )}
      </div>
    </div>
  );
}
