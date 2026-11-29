import { Group, Panel } from "react-resizable-panels";
import type { ReactNode } from "react";

import CentrePanelLayout from "./CentrePanelLayout";
import RightPanelLayout from "./RightPanelLayout";
import { usePaneChrome } from "./PaneChromeContext";

/**
 * The main area: one pane of the outer group, holding a group of its own.
 *
 * This is the shape the product has — the column reads the board, so it belongs
 * inside the board's area, not beside the rail. The nesting is also what makes the
 * numbers honest: the inner group divides `main`, so a rail that grows takes width
 * from the whole main area (board *and* column) instead of from the board alone.
 */
export default function MainPanelLayout({ children }: { children: ReactNode }) {
  const { mainEl, innerRef, onInnerChanged } = usePaneChrome();

  return (
    <Panel id="main" minSize={0} maxSize="100%" className="min-w-0">
      <div ref={mainEl} className="h-full min-w-0">
        <Group
          id="main-layout"
          orientation="horizontal"
          className="h-full"
          groupRef={innerRef}
          onLayoutChanged={onInnerChanged}
          resizeTargetMinimumSize={{ fine: 16, coarse: 28 }}
          snapBehavior="on-release"
          disableCursor
        >
          <CentrePanelLayout>{children}</CentrePanelLayout>
          <RightPanelLayout />
        </Group>
      </div>
    </Panel>
  );
}
