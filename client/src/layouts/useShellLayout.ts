import {
  useCallback,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";

import {
  useGroupRef,
  type Layout,
  type LayoutChangedMeta,
} from "react-resizable-panels";

import {
  computeLayouts,
  divergence,
  giveWay,
  initialSizes,
  settleDrag,
  type Edge,
  type ShellState,
} from "@/lib/shellLayout";

/** An element's measured width in px, 0 until the first measurement. */
function useElementWidth(elementRef: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    setWidth(element.clientWidth);

    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setWidth(element.clientWidth));
    });

    observer.observe(element);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [elementRef]);

  return width;
}

interface Args {
  /** What the reader chose (the store, read together). */
  state: ShellState;
  /** Write a change back. Called only for user drags and commands. */
  commit: (patch: Partial<ShellState>) => void;
  /** The measured group width, for anything that needs it (the readout). */
  onWidth?: (width: number) => void;
  /** True while a sash is dragging — prevents setLayout from fighting active drags. */
  resizing?: boolean;
}

/**
 * The one place the shell's layout is written — for both groups.
 *
 * Two groups, two `setLayout()` calls, one computation: `computeLayouts` answers
 * `{ outer, inner }` from the same pixel widths, so the rail's group and the
 * column's group can never disagree about how wide the board is.
 *
 * - No `expand()`, no `resize()`, no `collapse()`: each of those re-lays a group by
 *   itself, which is what interleaved and dropped the restore in F1.
 * - `onLayoutChanged` is the only reader, and only for `meta.isUserInteraction`. Our
 *   own writes, the first mount, constraint recomputes and window resizes all report
 *   `false`, so none of them can write a width or a mode back.
 * - The outer group's percentages are of the whole shell; the inner group's are of
 *   `main`. `settleDrag` is told which one reported, and converts accordingly.
 */
export function useShellLayout({ state, commit, onWidth, resizing }: Args) {
  const outerRef = useGroupRef();
  const innerRef = useGroupRef();

  const groupEl = useRef<HTMLDivElement | null>(null);
  const mainEl = useRef<HTMLDivElement | null>(null);

  const width = useElementWidth(groupEl);
  const mainWidth = useElementWidth(mainEl);

  /* Frozen at mount. The library treats a changed `defaultSize` as a constraint
     change and re-lays the group out, which would fight the `setLayout` below. */
  const [initial] = useState(() => initialSizes(state));

  /* The separator the reader last touched: pointer or keyboard focus. */
  const edge = useRef<Edge | null>(null);

  /* Bumped after each user drag to force one re-apply even when no stored value
     changed (the drag disturbed a neighbour we deliberately did not store). */
  const [settled, bumpSettled] = useReducer((n: number) => n + 1, 0);

  const stateRef = useRef(state);
  const widthRef = useRef(width);
  const mainRef = useRef(mainWidth);

  useLayoutEffect(() => {
    stateRef.current = state;
    widthRef.current = width;
    mainRef.current = mainWidth;
    onWidth?.(width);
  });

  const { railOpen, railCollapsed, railPx, columnOpen, columnPx, fullWidth } =
    state;

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;

    /* Unmeasured: `defaultSize` carries the first frame, and this runs again the
       moment a width exists. Never guess a width. */
    if (!outer || !inner || width <= 0) return;
    /* Do not disrupt active user dragging with imperative resets. */
    if (resizing) return;

    const want = computeLayouts(width, {
      railOpen,
      railCollapsed,
      railPx,
      columnOpen,
      columnPx,
      fullWidth,
    });

    const gotOuter = outer.setLayout(want.outer);
    const gotInner = inner.setLayout(want.inner);

    if (import.meta.env.DEV) {
      if (divergence(want.outer, gotOuter) > 0.5) {
        console.warn(
          "[shell] the outer group did not apply the requested layout",
          { want: want.outer, got: gotOuter, width },
        );
      }
      if (divergence(want.inner, gotInner) > 0.5) {
        console.warn(
          "[shell] the inner group did not apply the requested layout",
          { want: want.inner, got: gotInner, mainWidth: mainRef.current },
        );
      }
    }
  }, [
    outerRef,
    innerRef,
    width,
    railOpen,
    railCollapsed,
    railPx,
    columnOpen,
    columnPx,
    fullWidth,
    settled,
    resizing,
  ]);

  /** Reads one group's answer back as pixels, for the model. */
  const px = useCallback((layout: Layout, which: "outer" | "inner") => {
    const groupPx = widthRef.current;
    const mainPx = mainRef.current;

    if (which === "outer") {
      const rail = ((layout.sidebar ?? 0) / 100) * groupPx;
      return { left: rail, centre: groupPx - rail, right: 0 };
    }

    const column = ((layout.right ?? 0) / 100) * mainPx;
    return {
      left: groupPx - mainPx,
      centre: mainPx - column,
      right: column,
    };
  }, []);

  /** A finished drag in the rail's group. */
  const onOuterChanged = useCallback(
    (layout: Layout, meta: LayoutChangedMeta) => {
      if (!meta.isUserInteraction) return;

      commit(
        settleDrag(
          widthRef.current,
          mainRef.current,
          layout as unknown as Record<string, number>,
          "outer",
          edge.current,
        ),
      );
      bumpSettled();
    },
    [commit],
  );

  /** A finished drag in the main area's group. */
  const onInnerChanged = useCallback(
    (layout: Layout, meta: LayoutChangedMeta) => {
      if (!meta.isUserInteraction) return;

      commit(
        settleDrag(
          widthRef.current,
          mainRef.current,
          layout as unknown as Record<string, number>,
          "inner",
          edge.current,
        ),
      );
      bumpSettled();
    },
    [commit],
  );

  /**
   * The board ran into its floor mid-drag: take the width from the pane at the
   * other end instead of letting the drag stop.
   */
  const rebalance = useCallback(
    (which: "outer" | "inner", layout: Layout) => {
      const groupPx = widthRef.current;
      if (!groupPx) return;

      const measured = px(layout, which);
      const given = giveWay(
        groupPx,
        measured,
        edge.current ?? "left",
        stateRef.current,
      );
      if (!given) return;

      const want = computeLayouts(groupPx, {
        ...stateRef.current,
        railPx: given.left,
        columnPx: given.right,
      });

      outerRef.current?.setLayout(want.outer);
      innerRef.current?.setLayout(want.inner);
    },
    [px, outerRef, innerRef],
  );

  /** Spread onto each `<Separator>` so a drag knows which edge it is. */
  const separatorProps = (which: Edge) => ({
    onPointerDown: () => {
      edge.current = which;
    },
    onFocus: () => {
      edge.current = which;
    },
  });

  return {
    outerRef,
    innerRef,
    groupEl,
    mainEl,
    /** Which divider the pointer is on, so a live drag can rebalance. */
    edgeRef: edge,
    onOuterChanged,
    onInnerChanged,
    rebalance,
    separatorProps,
    /** Pixel `defaultSize`s for the first frame (numbers are pixels in v4). */
    initial,
    /** Both measured widths, for the readout and for the rebalance. */
    widths: { group: width, main: mainWidth },
  };
}
