/**
 * The shell's numbers, and the two groups that hold them.
 *
 * The layout is **two groups, not one**. The rail is the only pane next to the main
 * area, so the outer group is `sidebar | main`; the column lives *inside* the main
 * area, so a nested group holds `centre | right`. That is the shape the product has
 * — the column is part of the board's world, not a third sibling of the rail — and
 * it is why a drag on the rail cannot hand width to the column by accident.
 *
 * The library works in percentages of whatever group a panel is in, so the maths is
 * done in **pixels** here and converted once, at the edge, per group. Nothing else
 * in the app reads a percentage.
 */

export const SHELL = {
  left: { min: 220, max: 420, default: 280, collapsed: 72 },
  centre: { min: 420 },
  /** `max` is the *soft* maximum: what a normal (non-full-width) drag keeps. */
  right: { min: 320, max: 600, default: 420 },
  /** Handed to the library as `collapsedThreshold`, and read by `settleDrag`. */
  slop: 32,
} as const;

export type ShellConfig = typeof SHELL;

/** The outer group: the rail, and everything else. */
export type OuterId = "sidebar" | "main";
/** The inner group, inside `main`: the board, and the column that reads it. */
export type InnerId = "centre" | "right";

/** The library's own layout shape, re-exported so callers import one module. */
export type { Layout } from "react-resizable-panels";

export type OuterLayout = Record<OuterId, number>;
export type InnerLayout = Record<InnerId, number>;

/** Both groups at once — what one `computeLayouts` answers. */
export interface ShellLayouts {
  outer: OuterLayout;
  inner: InnerLayout;
}

/**
 * What the reader chose.
 *
 * Widths are the *intended* open widths in px and are never 0 and never derived
 * from what the library happened to report: they change only when the reader drags
 * (`settleDrag`) or on an explicit command.
 *
 * `railCollapsed` is the icon strip — open, but narrower than the open floor.
 */
export type ShellState = {
  railOpen: boolean;
  railCollapsed: boolean;
  railPx: number;
  columnOpen: boolean;
  columnPx: number;
  /** The column takes the whole main area and the board collapses. */
  fullWidth: boolean;
};

export type Edge = "left" | "right";

export const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/** The rail's width in px: 0 when it is off the page, the strip when collapsed. */
export function railWidth(s: ShellState, c: ShellConfig = SHELL): number {
  if (!s.railOpen) return 0;
  return s.railCollapsed
    ? c.left.collapsed
    : clamp(s.railPx, c.left.min, c.left.max);
}

/** Can both side panes sit beside the board's floor? */
export function fitsBoth(groupPx: number, c: ShellConfig = SHELL): boolean {
  return c.left.min + c.centre.min + c.right.min <= groupPx;
}

/**
 * Can the rail, the board's floor and the column's floor all sit in this group?
 *
 * The column is counted even when it is closed: a command that opens the rail has to
 * leave room for the column that may follow, or the two commands fight.
 */
export function fitsWithRail(
  groupPx: number,
  railPx: number,
  c: ShellConfig = SHELL,
): boolean {
  return groupPx >= railPx + c.centre.min + c.right.min;
}

/** Percentages that always sum to exactly 100: the other pane takes the remainder. */
const share = (px: number, total: number) =>
  total > 0 ? clamp((px / total) * 100, 0, 100) : 0;

export function toOuterLayout(railPx: number, groupPx: number): OuterLayout {
  const sidebar = share(railPx, groupPx);
  return { sidebar, main: Math.max(0, 100 - sidebar) };
}

export function toInnerLayout(columnPx: number, mainPx: number): InnerLayout {
  const right = share(columnPx, mainPx);
  return { right, centre: Math.max(0, 100 - right) };
}

/**
 * Both groups, from what the reader chose.
 *
 * The board's floor is the only rule that can move a width the reader did not
 * touch: when the rail and the column together would leave less than `centre.min`,
 * the column gives first and the rail second, because the column is the pane that
 * was opened most recently and the rail is the one the reader has been living with.
 */
export function computeLayouts(
  groupPx: number,
  s: ShellState,
  c: ShellConfig = SHELL,
): ShellLayouts {
  if (!(groupPx > 0)) {
    throw new RangeError("computeLayouts needs a measured group width");
  }

  let rail = railWidth(s, c);
  let column = s.columnOpen ? clamp(s.columnPx, c.right.min, c.right.max) : 0;

  if (s.columnOpen && s.fullWidth) {
    column = Math.max(0, groupPx - rail);
  } else {
    let over = rail + column + c.centre.min - groupPx;

    if (over > 0 && column > 0) {
      const give = Math.min(over, column - c.right.min);
      column -= give;
      over -= give;
    }

    if (over > 0 && rail > 0) {
      const floor = s.railCollapsed ? c.left.collapsed : c.left.min;
      rail -= Math.min(over, Math.max(0, rail - floor));
    }
  }

  const main = Math.max(0, groupPx - rail);

  return {
    outer: toOuterLayout(rail, groupPx),
    inner: toInnerLayout(column, main),
  };
}

/** The first frame's pixel sizes, before anything is measured. */
export function initialSizes(s: ShellState, c: ShellConfig = SHELL) {
  return {
    rail: railWidth(s, c),
    column: s.columnOpen ? clamp(s.columnPx, c.right.min, c.right.max) : 0,
  };
}

/**
 * The width a drag may take from the pane at the other end.
 *
 * A drag can run the board into its floor: the library only resizes the two panes
 * beside the divider it is moving, so the board would simply stop. While a divider
 * is held, the pane at the other end gives way instead — this decides how much, and
 * the shell writes both groups back.
 */
export function giveWay(
  groupPx: number,
  px: { left: number; centre: number; right: number },
  edge: Edge,
  s: ShellState,
  c: ShellConfig = SHELL,
): { left: number; right: number } | null {
  const short = c.centre.min - px.centre;
  if (!(groupPx > 0) || short <= 0.5) return null;

  /* The dragged pane keeps what it has; the other one gives. */
  const other = edge === "left" ? px.right : px.left;
  const floor =
    edge === "left"
      ? s.columnOpen
        ? c.right.min
        : 0
      : s.railCollapsed
        ? c.left.collapsed
        : c.left.min;

  const take = Math.min(short, Math.max(0, other - floor));
  if (take <= 0.5) return null;

  return edge === "left"
    ? { left: px.left, right: px.right - take }
    : { left: px.left - take, right: px.right };
}

/**
 * What a finished drag means, in the state the store keeps.
 *
 * A drag never hides a pane: it stops at the floor and stays open. Hiding is a
 * command's business (⌘B, ⌘J, the mode menu, the navbar's rail button), because a
 * gesture that runs out of room is not a reader asking for the pane to go away.
 *
 * @param groupPx  the measured width of the group that reported the drag
 * @param mainPx   the measured width of `main`, which the inner group divides
 * @param layout   the percentages that group reported
 * @param which    which group reported — `outer` for the rail's divider
 */
export function settleDrag(
  groupPx: number,
  mainPx: number,
  layout: Record<string, number>,
  which: "outer" | "inner",
  edge: Edge | null,
  c: ShellConfig = SHELL,
): Partial<ShellState> {
  if (!edge) return {};

  const SLOP = 32;

  if (which === "outer" || edge === "left") {
    if (!(groupPx > 0)) return {};
    const rail = ((layout.sidebar ?? 0) / 100) * groupPx;

    return {
      railOpen: true,
      railCollapsed: false,
      railPx: clamp(rail, c.left.min, c.left.max),
    };
  }

  if (!(mainPx > 0)) return {};
  const column = ((layout.right ?? 0) / 100) * mainPx;

  /* The column stops at its floor; it does not close itself. */
  if (column < c.right.min - SLOP) {
    return { columnOpen: true, fullWidth: false, columnPx: c.right.min };
  }

  /* The board was pushed below its floor, which a collapsible pane does by
     collapsing. That is the "drag past the stop" gesture: flip to full width and
     keep the old `columnPx`, so leaving full width restores it. */
  if (mainPx - column < c.centre.min - SLOP) {
    return { columnOpen: true, fullWidth: true };
  }

  return {
    columnOpen: true,
    fullWidth: false,
    columnPx: clamp(column, c.right.min, c.right.max),
  };
}

/** How far the library's answer is from the one we asked for, in percentage points. */
export function divergence(
  want: Record<string, number>,
  got: Record<string, number>,
): number {
  return Object.keys(want).reduce(
    (worst, id) => Math.max(worst, Math.abs((want[id] ?? 0) - (got[id] ?? 0))),
    0,
  );
}
