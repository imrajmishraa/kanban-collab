import { createContext, useContext } from "react";
import type { RefObject } from "react";

import type { Edge, Layout } from "@/lib/shellLayout";
import type {
  GroupImperativeHandle,
  PanelImperativeHandle,
} from "react-resizable-panels";

/**
 * What a pane needs from the shell, and nothing else.
 *
 * The groups own the drag: only the library knows which separator the pointer is on,
 * and only the shell knows the measured widths. Both are handed down through this
 * context so a pane can draw its own `Panel` and `Separator` without taking the
 * engine as six props.
 */
export interface PaneChrome {
  /** Pixel `defaultSize` for the first frame, before a measurement lands. */
  initial: { rail: number; column: number };
  /** Tells the engine which edge a drag belongs to. */
  separatorProps: (edge: Edge) => {
    onPointerDown: () => void;
    onFocus: () => void;
  };
  /** True while a divider is held — the shell kills transitions on it. */
  resizing: boolean;
  setResizing: (resizing: boolean) => void;
  /** The `main` panel's element, so the inner group can be measured. */
  mainEl: RefObject<HTMLDivElement | null>;
  /** The inner group, which lives inside `main`. */
  innerRef: RefObject<GroupImperativeHandle | null>;
  /** The rail's own handle: `collapse()` and `expand()` are the library's. */
  sidebarRef: RefObject<PanelImperativeHandle | null>;
  /** A drag inside the inner group, settled by the shell. */
  onInnerChanged: (
    layout: Layout,
    meta: { isUserInteraction: boolean },
  ) => void;
}

export const PaneChromeContext = createContext<PaneChrome | null>(null);

export function usePaneChrome(): PaneChrome {
  const chrome = useContext(PaneChromeContext);

  if (!chrome) {
    throw new Error(
      "A pane was rendered outside the shell. Wrap it in `ShellLayout`.",
    );
  }

  return chrome;
}
