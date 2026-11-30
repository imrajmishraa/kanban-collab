import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

import { useAppConfig } from "@/stores/appConfig";
import { useSheetDismiss } from "@/components/layout/useSheetDismiss";
import {
  PANEL,
  clampPanelWidth,
  computePanel,
  panelStops,
} from "@/components/layout/panelMetrics";
import { dampedWidth, snapToStops } from "@/lib/railDrag";
import { RAIL_MIN, besideMax, couple, panelDragLevel } from "@/lib/panelCouple";

import PanelHeader from "@/components/layout/PanelHeader";
import { useSidecarStore } from "@/stores/sidecarStore";
import RightPanelNavbar from "./RightPanelNavbar";
import RightPanelOverview from "./RightPanelOverview";
import SidecarMediaTab from "./SidecarMediaTab";
import SidecarReviewTab from "./SidecarReviewTab";
import SidecarSwarmTab from "./SidecarSwarmTab";
import SidecarTasksTab from "./SidecarTasksTab";

interface RightPanelProps {
  /** What the app rail reserves, so this column can touch it but never cover it. */
  appRailWidth: number;
  /** Below 700 the panel is the whole window, over the page, and reserves nothing. */
  sheet?: boolean;
  /**
   * Inside a resizable group. The pane places and sizes the column, so it stops
   * being `fixed`, fills its pane, and gives up its own divider — the group's
   * separator is the divider. Default false: `AppLayout` is unchanged.
   */
  embedded?: boolean;
  onResizeStart: () => void;
  onResizeEnd: () => void;
}

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform);

export default function RightPanel({
  appRailWidth,
  sheet = false,
  embedded = false,
  onResizeStart,
  onResizeEnd,
}: RightPanelProps) {
  const mode = useAppConfig((state) => state.layout.main.right.mode);
  const width = useAppConfig((state) => state.layout.main.right.width);
  const setWidth = useAppConfig((state) => state.layout.main.right.setWidth);
  const setMode = useAppConfig((state) => state.layout.main.right.setMode);
  const level = useAppConfig((state) => state.layout.main.right.level);
  const setLevel = useAppConfig((state) => state.layout.main.right.setLevel);
  const toggleLevel = useAppConfig(
    (state) => state.layout.main.right.toggleLevel,
  );

  const [viewport, setViewport] = useState(() =>
    typeof window === "undefined" ? 1440 : window.innerWidth,
  );
  /* The rail is pushed by this drag, so the column needs its setter. */
  const railSetWidth = useAppConfig(
    (state) => state.appearance.sidebar.setWidth,
  );

  const [dragging, setDragging] = useState(false);
  const [moving, setMoving] = useState(false);
  const activeSection = useSidecarStore((s) => s.activeSection);

  const startX = useRef(0);
  const startWidth = useRef(0);

  useEffect(() => {
    const onResize = () => setViewport(window.innerWidth);

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const layout = computePanel({
    mode,
    level,
    width,
    viewport,
    appRailWidth,
  });

  const stops = panelStops(layout.ceiling);

  /* One number for everything: the column's width, the page's margin and the navbar's
     right edge all read `reserved`. Rendering the stored width while the page made room
     for `remaining` is what left a 700px hole. */
  const panelWidth = layout.reserved;

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;

    startX.current = event.clientX;
    /* What is actually on screen, not the stored width: grabbing a `remaining` column
       must not snap back to 420. */
    startWidth.current = panelWidth;
    /* The rail's width at this moment is the drag's reference for its own range. */

    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setMoving(false);

    /* Grabbing a `remaining` column means "make it a column again", starting from the
       ceiling so the first move is continuous. */
    if (level === "remaining") {
      setLevel("normal");
      setWidth(layout.ceiling);
      startWidth.current = layout.ceiling;
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;

    /* A drag starts on the first real move; 6px, so a shaky click is still a click. */
    if (!moving) {
      if (Math.abs(event.clientX - startX.current) < 6) return;

      setMoving(true);
      onResizeStart();
    }

    /* This is the left edge of a right-hand column: dragging left widens. */
    /* Damped: the column follows 60% of the pointer's travel, so the drag reads as smooth
       instead of twitchy. The same number the rail uses. */
    const raw = dampedWidth(
      startWidth.current,
      startX.current,
      event.clientX,
      -1,
    );

    /* The ladder: beside the board → `remaining` (board gone, rail kept) → `full`. */
    const next = panelDragLevel(raw, viewport, RAIL_MIN);

    if (next !== "normal") {
      setLevel(next);
      return;
    }

    /* The rail gives ground — down to its minimum, not down to where it happens to be. */
    const pair = couple({
      active: "panel",
      railWanted: appRailWidth,
      panelWanted: raw,
      viewport,
      railFloor: RAIL_MIN,
      panelFloor: PANEL.MIN,
    });

    /* Clamped to the column's own range: a ceiling from before the drag cut it back. */
    /* `PANEL.MAX` is a magnetic stop, not a ceiling: beside the board the column may reach
       `viewport - RAIL_MIN - PAGE_MIN` — 620 at 1280 — which is exactly where the rail hits
       its 240. */
    const beside = besideMax(viewport, RAIL_MIN);
    const snapped = Math.min(
      beside,
      Math.max(PANEL.MIN, snapToStops(pair.panel, stops)),
    );

    setLevel("normal");
    /* Amber means "resting on a stop" — the rail's floor is not one of them. */
    setWidth(snapped);

    /* Only a real push is written: frame jitter must not resize the rail. */
    if (Math.abs(pair.rail - appRailWidth) >= 2) railSetWidth(pair.rail);
  };

  /* Ends a drag — and treats a press that never moved as a click. `fromPointerUp` is a
     parameter because the same handler is bound to `pointercancel`. */
  /* Stable reference for the window listeners. */
  const endDragRef = useRef<(fromPointerUp?: boolean) => void>(() => {});

  const endDrag = (fromPointerUp = false) => {
    if (!dragging) return;

    const wasMoving = moving;

    setDragging(false);
    setMoving(false);
    delete document.body.dataset.dragging;

    if (wasMoving) {
      onResizeEnd();
      return;
    }

    /* A single click on the divider closes the column. */
    if (fromPointerUp) setMode("off");
  };

  /*
   * The drag must end even when the pointerup happens somewhere else — outside the window,
   * on another element, or after the capture was lost. Without this `dragging`, `moving` and
   * the drag state stayed set and the next hover moved the column,
   * because the handler still believed a drag was in progress.
   */
  /* Refreshed every render; the ref is the dependency-free channel. */
  useEffect(() => {
    endDragRef.current = endDrag;
  });

  useEffect(() => {
    if (!dragging) return;

    const stop = () => endDragRef.current();

    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);

    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, [dragging]);

  /* Three ways out of a sheet, none of them a drag handle. */
  const sheetDismiss = useSheetDismiss({
    sheet,
    onClose: () => setMode("off"),
  });

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = event.shiftKey ? 32 : 8;

    const next =
      event.key === "ArrowLeft"
        ? panelWidth + step
        : event.key === "ArrowRight"
          ? panelWidth - step
          : event.key === "Home"
            ? PANEL.MIN
            : event.key === "End"
              ? layout.ceiling
              : null;

    if (next === null) return;

    event.preventDefault();
    setLevel("normal");
    setWidth(clampPanelWidth(next, layout.ceiling));
  };

  if (layout.hidden) return null;

  return (
    <aside
      id="right-panel"
      aria-label="Panel"
      style={{ width: sheet ? undefined : embedded ? "100%" : panelWidth }}
      {...sheetDismiss}
      className={cn(
        sheet
          ? "fixed inset-0 z-50 flex w-full flex-col bg-(--bg-root)"
          : embedded
            ? /* The group's separator draws the edge: a border here too was a
                 second hairline, one pixel apart from the first. */
              "relative flex h-full w-full flex-col bg-(--bg-root)"
            : "fixed inset-y-0 right-0 z-30 hidden h-dvh flex-col border-l border-(--hairline) bg-(--bg-root) lg:flex",
        "pb-[env(safe-area-inset-bottom)]",
      )}
    >
      {/* The divider hangs off the panel's own left edge, outside its box: the
          column does not clip, so it needs no sibling in the layout. */}
      {!sheet && !embedded && (
        <button
          type="button"
          role="separator"
          aria-orientation="vertical"
          aria-controls="right-panel"
          aria-label="Resize panel"
          aria-valuemin={PANEL.MIN}
          aria-valuemax={layout.ceiling}
          aria-valuenow={Math.min(panelWidth, layout.ceiling)}
          aria-valuetext={`${Math.min(panelWidth, layout.ceiling)} pixels`}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => endDrag(true)}
          onPointerCancel={() => endDrag()}
          /* No double-click: a single click already closes the column, so the first click
           of a double-click would take the divider away with it. `Home` still resets. */
          onKeyDown={onKeyDown}
          /* Inline: `base.css` sets `cursor: pointer` on `button` unlayered, and
           unlayered CSS beats every Tailwind `@layer utilities` class. */
          style={{ cursor: "col-resize" }}
          className={cn(
            "absolute inset-y-0 left-0 z-40 w-4 -translate-x-1/2",
            "touch-none border-0 bg-transparent p-0",
            "after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2",
            "after:bg-transparent after:transition-colors",
            "hover:after:bg-(--link) focus-visible:after:bg-(--link)",
          )}
        />
      )}

      {sheet ? (
        <PanelHeader
          level={level}
          isMac={isMac}
          notificationsOpen={false}
          unreadCount={0}
          onToggleLevel={toggleLevel}
          onToggleNotifications={() => {}}
          onClose={() => setMode("off")}
        />
      ) : (
        <RightPanelNavbar
          level={level}
          isMac={isMac}
          onToggleLevel={toggleLevel}
          onClose={() => setMode("off")}
        />
      )}

      {/* Main Section Content */}
      <div className="min-h-0 flex-1 flex flex-col overflow-y-auto">
        {activeSection === "overview" && <RightPanelOverview />}
        {activeSection === "tasks" && <SidecarTasksTab />}
        {activeSection === "media" && <SidecarMediaTab />}
        {activeSection === "review" && <SidecarReviewTab />}
        {activeSection === "swarm" && <SidecarSwarmTab />}
        {(activeSection === "code" || activeSection === "files") && (
          <div className="flex h-full flex-col p-3 font-mono text-xs select-text overflow-y-auto">
            <p className="text-(--text-muted) mb-2">
              // client/src/stores/terminalStore.ts
            </p>
            <pre className="text-(--text-secondary) leading-relaxed">
              {`import { create } from "zustand";

export interface TerminalLog {
  id: string;
  time: string;
  type: "info" | "warn" | "error" | "command" | "success";
  text: string;
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  open: false,
  height: 240,
  activeTab: "terminal",
  // Antigravity terminal state...
}));`}
            </pre>
          </div>
        )}
        {activeSection === "browser" && (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-(--text-muted)">
            <p className="font-medium text-(--text-secondary)">
              Browser Preview
            </p>
            <p className="mt-1">
              Enter a URL in the search bar to preview a page.
            </p>
          </div>
        )}
        {activeSection === "plugins" && (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-(--text-muted)">
            <p className="font-medium text-(--text-secondary)">Plugins</p>
            <p className="mt-1">No active workspace plugins enabled.</p>
          </div>
        )}
      </div>
    </aside>
  );
}
