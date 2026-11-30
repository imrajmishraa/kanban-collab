import { Panel, Separator } from "react-resizable-panels";

import DashboardSidebar from "@/components/sidebar/DashboardSidebar";
import { useAppConfig } from "@/stores/appConfig";
import { SHELL } from "@/lib/shellLayout";

import { dividerClass } from "./divider";
import { usePaneChrome } from "./PaneChromeContext";

/**
 * The rail: the pane, its divider, and the state that controls whether it
 * is open or hidden. Toggling occurs strictly on click or key press (⌘B).
 */
export default function SidebarPanelLayout() {
  const { initial, separatorProps, setResizing } = usePaneChrome();

  const mode = useAppConfig((s) => s.appearance.sidebar.mode);
  const setMode = useAppConfig((s) => s.appearance.sidebar.setMode);

  const open = mode !== "hidden";

  return (
    <>
      <Panel
        id="sidebar"
        defaultSize={initial.rail}
        minSize={
          mode === "hidden"
            ? 0
            : mode === "collapsed"
              ? SHELL.left.collapsed
              : SHELL.left.min
        }
        maxSize={
          mode === "hidden"
            ? 0
            : mode === "collapsed"
              ? SHELL.left.collapsed
              : SHELL.left.max
        }
        collapsible
        collapsedSize={0}
        collapsedThreshold={SHELL.slop}
        /* Pixels, because the model is in pixels: a rail at 280 stays 280 when the
           window grows, instead of scaling with the group. */
        groupResizeBehavior="preserve-pixel-size"
        className="min-w-0 overflow-hidden"
      >
        {open ? (
          <div
            /* Open, the rail sits on its own surface; the change is the colour
               transition, not a movement — see `.panel-surface`. Toggle occurs
               strictly on click or key press, never on hover. */
            className="panel-surface h-full"
            data-open={open}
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
        className={dividerClass(open && mode !== "collapsed")}
        /* Inline: `base.css` sets `cursor: pointer` unlayered, and unlayered CSS
           beats every Tailwind `@layer utilities` class. */
        style={{
          cursor: open && mode !== "collapsed" ? "col-resize" : undefined,
        }}
        aria-label="Resize the rail"
        aria-controls="sidebar"
        aria-valuenow={useAppConfig.getState().appearance.sidebar.width}
        aria-valuemin={
          mode === "collapsed" ? SHELL.left.collapsed : SHELL.left.min
        }
        aria-valuemax={
          mode === "collapsed" ? SHELL.left.collapsed : SHELL.left.max
        }
        disabled={!open || mode === "collapsed"}
      />
    </>
  );
}
