import { Panel, Separator } from "react-resizable-panels";

import DashboardSidebar from "@/components/sidebar/DashboardSidebar";
import { useAppConfig } from "@/stores/appConfig";
import { SHELL } from "@/lib/shellLayout";
import { scheduleEnd, startPreview } from "@/layouts/railPreview";

import { dividerClass } from "./divider";
import { usePaneChrome } from "./PaneChromeContext";

/**
 * The rail: the pane, its divider, and the two things only this pane knows — that
 * a collapsed strip is its own preview trigger, and that a click on it means
 * "hidden" when it is open.
 *
 * The preview overlay itself is not here. A hidden rail is a 0px pane and the
 * pane clips, so the overlay has to live outside the group; the shell draws it.
 */
export default function SidebarPanelLayout() {
  const { initial, separatorProps, setResizing, sidebarRef } = usePaneChrome();

  const mode = useAppConfig((s) => s.appearance.sidebar.mode);
  const hovering = useAppConfig((s) => s.appearance.sidebar.hovering);
  const setMode = useAppConfig((s) => s.appearance.sidebar.setMode);

  const open = mode !== "hidden";
  const collapsed = mode === "collapsed";
  /* A preview is the pointer, not a mode: the reader's mode is untouched. */
  const previewing = hovering;

  /* Off the page is not a width: the pane is not rendered, which is the only way
     `collapsedSize` can be 72 for the strip and 0 for hidden at the same time. */
  if (!open) return null;

  return (
    <>
      <Panel
        id="sidebar"
        panelRef={sidebarRef}
        defaultSize={initial.rail}
        /*
         * The floors are the library's now: `minSize` is the wall a drag stops at,
         * `maxSize` the ceiling, and `collapsedThreshold` is the 32px of slack that
         * makes a release near the floor mean the floor.
         */
        minSize={SHELL.left.min}
        maxSize={SHELL.left.max}
        collapsible
        collapsedSize={SHELL.left.collapsed}
        collapsedThreshold={SHELL.slop}
        /* Pixels, because the model is in pixels: a rail at 280 stays 280 when the
           window grows, instead of scaling with the group. */
        groupResizeBehavior="preserve-pixel-size"
        /* The stops a drag lands on: the floor, the default, the ceiling. */
        snapSizes={[SHELL.left.min, SHELL.left.default, SHELL.left.max]}
        className="min-w-0 overflow-hidden"
      >
        {!previewing ? (
          <div
            /* Open, the rail sits on its own surface; the change is the colour
               transition, not a movement — see `.panel-surface`. */
            className="panel-surface h-full"
            data-open={open}
            /* Collapsed, the strip itself is the trigger: 72px of sidebar is what
               the pointer lands on, so the handler has to be on its wrapper. */
            onMouseEnter={collapsed ? startPreview : undefined}
            onMouseLeave={collapsed ? scheduleEnd : undefined}
          >
            <DashboardSidebar
              onToggle={() => setMode(open ? "hidden" : "expanded")}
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
        className={dividerClass(open)}
        /* Inline: `base.css` sets `cursor: pointer` unlayered, and unlayered CSS
           beats every Tailwind `@layer utilities` class. */
        style={{ cursor: open ? "col-resize" : undefined }}
        aria-label="Resize the rail"
        aria-controls="sidebar"
        aria-valuenow={useAppConfig.getState().appearance.sidebar.width}
        aria-valuemin={collapsed ? SHELL.left.collapsed : SHELL.left.min}
        aria-valuemax={SHELL.left.max}
        disabled={!open}
      />
    </>
  );
}
