import { Panel, Separator } from "react-resizable-panels";

import RightPanel from "@/components/layout/RightPanel";
import { useAppConfig } from "@/stores/appConfig";
import { SHELL } from "@/lib/shellLayout";

import { dividerClass } from "./divider";
import { usePaneChrome } from "./PaneChromeContext";

/**
 * The column on the right: the pane, its divider, and the width the column itself
 * reports back while it is being dragged.
 */
export default function RightPanelLayout() {
  const { initial, separatorProps, setResizing } = usePaneChrome();

  const mode = useAppConfig((s) => s.layout.main.right.mode);
  const width = useAppConfig((s) => s.layout.main.right.width);
  const railOpen = useAppConfig((s) => s.appearance.sidebar.mode !== "hidden");
  const railPx = useAppConfig((s) => s.appearance.sidebar.width);

  const open = mode !== "off";

  return (
    <>
      <Separator
        {...separatorProps("right")}
        onPointerDown={() => {
          separatorProps("right").onPointerDown();
          setResizing(true);
        }}
        onPointerUp={() => setResizing(false)}
        className={dividerClass(open)}
        style={{ cursor: open ? "col-resize" : undefined }}
        aria-label="Resize the column"
        aria-controls="right"
        aria-valuenow={width}
        aria-valuemin={SHELL.right.min}
        aria-valuemax={SHELL.right.max}
        disabled={!open}
      />

      <Panel
        id="right"
        defaultSize={initial.column}
        minSize={SHELL.right.min}
        maxSize={SHELL.right.max}
        collapsible
        collapsedSize={0}
        collapsedThreshold={SHELL.slop}
        groupResizeBehavior="preserve-pixel-size"
        /* 0 is the closed state, so a drag can still close the column. */
        snapSizes={[SHELL.right.min, SHELL.right.default, SHELL.right.max]}
        className="min-w-0 overflow-hidden"
      >
        {open ? (
          <RightPanel
            appRailWidth={railOpen ? railPx : 0}
            embedded
            onResizeStart={() => setResizing(true)}
            onResizeEnd={() => setResizing(false)}
          />
        ) : null}
      </Panel>
    </>
  );
}
