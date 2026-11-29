import { useCallback, useRef } from "react";
import type { ReactNode } from "react";
import { Group, Panel, Separator } from "react-resizable-panels";

import DashboardNavbar from "@/components/sidebar/DashboardNavbar";
import { useAppConfig } from "@/stores/appConfig";
import { useTerminalStore } from "@/stores/terminalStore";
import { SHELL } from "@/lib/shellLayout";

import BottomTerminalPanel from "./BottomTerminalPanel";
import { horizontalDividerClass } from "./divider";
import AntigravityComposer from "@/components/workspace/AntigravityComposer";

/**
 * The center workspace: the primary board/editor area, and the optional
 * vertical split holding the terminal/console panel underneath.
 */
export default function CentrePanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const setScrollTop = useAppConfig((s) => s.layout.main.centre.setScrollTop);
  const scrolled = useRef(0);

  const terminalOpen = useTerminalStore((s) => s.open);
  const terminalHeight = useTerminalStore((s) => s.height);

  /* One write per frame at most: the store is not a scroll log. */
  const onScroll = useCallback(
    (event: React.UIEvent<HTMLElement>) => {
      const next = event.currentTarget.scrollTop;
      if (Math.abs(next - scrolled.current) < 24) return;

      scrolled.current = next;
      setScrollTop(next);
    },
    [setScrollTop],
  );

  return (
    <Panel
      id="centre"
      minSize={SHELL.centre.min}
      maxSize="100%"
      collapsible
      collapsedSize={0}
      /* The one panel that keeps the default `preserve-relative-size`: the board is
         the remainder, and a group must contain at least one such panel. */
      className="min-w-0"
    >
      <Group
        id="centre-vertical-group"
        orientation="vertical"
        className="h-full w-full"
        resizeTargetMinimumSize={{ fine: 16, coarse: 28 }}
      >
        {/* Top: Primary Board / Editor Canvas */}
        <Panel
          id="centre-main-board"
          minSize={30}
          className="flex flex-col min-h-0"
        >
          <main
            className="flex h-full flex-col overflow-y-auto scroll-smooth"
            onScroll={onScroll}
          >
            {/* The bar belongs to the board's column: the rail and the column are its
                neighbours, not its parents. */}
            <DashboardNavbar embedded />

            {/* `fixed` takes the bar out of the flow, so its height is reserved here. */}
            <div className="flex-1 pt-12">{children}</div>

            {/* Antigravity Desktop Composer */}
            <AntigravityComposer />
          </main>
        </Panel>

        {/* Vertical Split: Separator + Terminal Panel */}
        {terminalOpen && (
          <>
            <Separator
              className={horizontalDividerClass(terminalOpen)}
              style={{ cursor: terminalOpen ? "row-resize" : undefined }}
              aria-label="Resize console panel"
            />
            <Panel
              id="centre-bottom-terminal"
              defaultSize={terminalHeight}
              minSize={120}
              maxSize={500}
              collapsible
              collapsedSize={0}
              groupResizeBehavior="preserve-pixel-size"
              className="min-h-0 overflow-hidden"
            >
              <BottomTerminalPanel />
            </Panel>
          </>
        )}
      </Group>
    </Panel>
  );
}
