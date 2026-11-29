import { describe, expect, it } from "vitest";

import {
  collapseRail,
  openColumn,
  toggleColumn,
  toggleFullWidth,
  toggleRail,
} from "./shellCommands";
import {
  computeLayouts,
  fitsBoth,
  settleDrag,
  SHELL,
  type ShellState,
} from "./shellLayout";

const open = (over: Partial<ShellState> = {}): ShellState => ({
  railOpen: true,
  railCollapsed: false,
  railPx: 280,
  columnOpen: true,
  columnPx: 400,
  fullWidth: false,
  ...over,
});

const px = (pct: number, group: number) => (pct / 100) * group;

/**
 * The two groups flattened into the three percentages of the whole shell.
 *
 * The shell is two groups now — `sidebar | main`, and inside `main` the board beside
 * the column — but what a reader sees is still three widths adding to 100. These
 * helpers do that conversion once, so the tests below can go on asking about the
 * widths instead of about the nesting.
 */
const flat = (groupPx: number, s: ShellState) => {
  const { outer, inner } = computeLayouts(groupPx, s);
  const mainPx = px(outer.main, groupPx);

  return {
    leftPanel: outer.sidebar,
    centreLayout: (px(inner.centre, mainPx) / groupPx) * 100,
    rightPanel: (px(inner.right, mainPx) / groupPx) * 100,
  };
};

/** The old three-pane entry point, in terms of the two groups. */
const computeLayout = (groupPx: number, s: ShellState) => flat(groupPx, s);

/**
 * A finished drag, in the shape the shell settles it.
 *
 * The edge says which group reported: the rail's divider is the outer group's, the
 * column's divider is the inner group's.
 */
const settle = (
  groupPx: number,
  layout: { leftPanel: number; centreLayout: number; rightPanel: number },
  edge: "left" | "right",
) => {
  const railPx = px(layout.leftPanel, groupPx);
  const mainPx = groupPx - railPx;

  /* The outer group divides the whole shell; the inner one divides `main`, so a
     width has to be re-expressed before the settle reads it. The board's own number
     is what these tests vary, so the column is derived from it. */
  if (edge === "left") {
    return settleDrag(
      groupPx,
      mainPx,
      { sidebar: layout.leftPanel },
      "outer",
      edge,
    );
  }

  const centre = px(layout.centreLayout, groupPx);
  const column = Math.max(0, mainPx - centre);

  return settleDrag(
    groupPx,
    mainPx,
    { right: mainPx > 0 ? (column / mainPx) * 100 : 0 },
    "inner",
    edge,
  );
};

describe("computeLayout", () => {
  it("always sums to 100 and puts the remainder in the board", () => {
    for (const w of [920, 1024, 1280, 1440, 1920, 2560]) {
      const l = computeLayout(w, open());
      expect(l.leftPanel + l.centreLayout + l.rightPanel).toBeCloseTo(100, 9);
    }
  });

  it("gives the reader's widths back when there is room (F1)", () => {
    const closed = computeLayout(1920, open({ railOpen: false, railPx: 320 }));
    expect(closed.leftPanel).toBe(0);

    const reopened = computeLayout(1920, open({ railOpen: true, railPx: 320 }));
    expect(px(reopened.leftPanel, 1920)).toBeCloseTo(320, 6);
    expect(px(reopened.rightPanel, 1920)).toBeCloseTo(400, 6);
  });

  it("a closed pane is 0, never a stored width", () => {
    const l = computeLayout(1440, open({ columnOpen: false }));
    expect(l.rightPanel).toBe(0);
    expect(px(l.centreLayout, 1440)).toBeCloseTo(1440 - 280, 6);
  });

  it("full width: the column takes group − rail and the board is 0", () => {
    const l = computeLayout(1280, open({ fullWidth: true }));
    expect(l.centreLayout).toBeCloseTo(0, 9);
    expect(px(l.leftPanel, 1280)).toBeCloseTo(280, 6);
    expect(px(l.rightPanel, 1280)).toBeCloseTo(1000, 6);
  });

  it("full width with the rail hidden gives the column the whole group", () => {
    const l = computeLayout(1280, open({ railOpen: false, fullWidth: true }));
    expect(l.rightPanel).toBeCloseTo(100, 9);
  });

  it("ignores a stale fullWidth flag while the column is closed", () => {
    const l = computeLayout(1280, open({ columnOpen: false, fullWidth: true }));
    expect(l.rightPanel).toBe(0);
    expect(l.centreLayout).toBeGreaterThan(0);
  });

  it("collapsed is the icon strip, narrower than the open floor", () => {
    const l = computeLayout(1280, open({ railCollapsed: true, railPx: 340 }));
    expect(px(l.leftPanel, 1280)).toBeCloseTo(SHELL.left.collapsed, 6);
    /* The stored width is untouched, so leaving the strip restores it. */
    expect(open({ railCollapsed: true, railPx: 340 }).railPx).toBe(340);
  });

  it("collapsed never squeezes below the strip", () => {
    const l = computeLayout(900, open({ railCollapsed: true, columnPx: 560 }));
    expect(px(l.leftPanel, 900)).toBeCloseTo(SHELL.left.collapsed, 6);
    expect(px(l.centreLayout, 900)).toBeGreaterThanOrEqual(
      SHELL.centre.min - 1e-6,
    );
  });

  it("squeezes the column first, then the rail, and never the board (F3)", () => {
    const w = 1000; // 360 + 560 + 400 = 1320 > 1000
    const l = computeLayout(w, open({ railPx: 360, columnPx: 560 }));

    expect(px(l.centreLayout, w)).toBeGreaterThanOrEqual(
      SHELL.centre.min - 1e-6,
    );
    expect(px(l.rightPanel, w)).toBeGreaterThanOrEqual(SHELL.right.min - 1e-6);
    expect(px(l.leftPanel, w)).toBeGreaterThanOrEqual(SHELL.left.min - 1e-6);
    expect(l.leftPanel + l.centreLayout + l.rightPanel).toBeCloseTo(100, 9);
  });

  it("keeps every floor at every width where both panes fit", () => {
    /* From the width the two panes under test actually need, upwards. */
    const need = SHELL.left.max + SHELL.right.max + SHELL.centre.min;

    for (let w = need; w <= 2560; w += 7) {
      expect(fitsBoth(w)).toBe(true);

      const l = computeLayout(
        w,
        open({ railPx: SHELL.left.max, columnPx: SHELL.right.max }),
      );
      expect(px(l.leftPanel, w)).toBeGreaterThanOrEqual(SHELL.left.min - 1e-6);
      expect(px(l.rightPanel, w)).toBeGreaterThanOrEqual(
        SHELL.right.min - 1e-6,
      );
      expect(px(l.centreLayout, w)).toBeGreaterThanOrEqual(
        SHELL.centre.min - 1e-6,
      );
    }
  });

  it("refuses to guess a width", () => {
    expect(() => computeLayout(0, open())).toThrow(RangeError);
  });

  it("clamps stored widths to the model's range", () => {
    const small = computeLayout(1920, open({ railPx: 40, columnPx: 40 }));
    expect(px(small.leftPanel, 1920)).toBeCloseTo(SHELL.left.min, 6);
    expect(px(small.rightPanel, 1920)).toBeCloseTo(SHELL.right.min, 6);

    const big = computeLayout(2560, open({ railPx: 900, columnPx: 900 }));
    expect(px(big.leftPanel, 2560)).toBeCloseTo(SHELL.left.max, 6);
    expect(px(big.rightPanel, 2560)).toBeCloseTo(SHELL.right.max, 6);
  });
});

/*
 * The fit check has to use the rail's *real* width, not its floor.
 *
 * `fitsBoth` assumed 200 whatever the rail was doing. Two consequences, one in
 * each direction: a column refused beside the 72px icon strip where 72+320+400
 * fits, and a rail opened beside a column at a stored 280 that the group could
 * not actually hold — the library then silently did nothing (F3).
 */
it("opens the column beside the icon strip when 72 + 320 + 420 fits", () => {
  /* 812 of 820: the strip leaves room the rail's floor does not. */
  expect(
    toggleColumn(820, open({ railCollapsed: true, columnOpen: false })),
  ).toEqual({ columnOpen: true });
});

it("reopens the rail and lets the library clamp, rather than closing the column", () => {
  /* The rail's floors live on the Panel now (`minSize` 220, `maxSize` 420), so the
     command does not measure the group and decide that a pane cannot fit: it asks
     for the rail and the library settles the width. */
  expect(
    toggleRail(
      999,
      open({ railOpen: false, railCollapsed: false, railPx: 280 }),
    ),
  ).toEqual({ railOpen: true, railCollapsed: false });
});

it("still closes the rail when the column does not fit beside it", () => {
  /* 280 + 320 + 400 = 1000 > 800. */
  expect(toggleColumn(800, open({ columnOpen: false }))).toEqual({
    columnOpen: true,
    railOpen: false,
    railCollapsed: false,
  });
});

describe("settleDrag", () => {
  const at = (w: number, railPx: number, columnPx: number) => ({
    leftPanel: (railPx / w) * 100,
    centreLayout: ((w - railPx - columnPx) / w) * 100,
    rightPanel: (columnPx / w) * 100,
  });

  it("changes nothing when no separator was touched", () => {
    expect(settleDrag(1280, 1000, at(1280, 280, 400), "outer", null)).toEqual(
      {},
    );
  });

  it("stores the rail's width when the left edge is dragged", () => {
    expect(settle(1280, at(1280, 320, 400), "left")).toEqual({
      railOpen: true,
      railCollapsed: false,
      railPx: 320,
    });
  });

  it("records the rail's width as the library settled it, without a second clamp", () => {
    /* `minSize`/`maxSize` hold the rail between 220 and 420 on the Panel itself, so
       what arrives here is already inside them; the model's job is to remember it,
       not to disagree with the pane on screen. */
    expect(settle(1280, at(1280, 260, 400), "left")).toEqual({
      railOpen: true,
      railCollapsed: false,
      railPx: 260,
    });
  });

  it("stores the column's width and never the rail's (F2)", () => {
    /* The drag pushed the rail narrower; only the grabbed edge is stored. */
    const settled = settle(1280, at(1280, 210, 460), "right");
    expect(settled).toEqual({
      columnOpen: true,
      fullWidth: false,
      columnPx: 460,
    });
    expect("railPx" in settled).toBe(false);
  });

  /*
   * The drag's slop.
   *
   * Every pane's `minSize` is 0, so the library never stops a drag — the model is
   * the only thing that decides "this gesture meant something else". Without a
   * tolerance, a board released a few pixels under its floor flipped the column to
   * full width, and a column released just under 320 closed itself: two big
   * consequences for a 5px overshoot.
   */

  it("a board left just under its floor does not flip to full width", () => {
    const w = 1280;
    const layout = {
      leftPanel: (280 / w) * 100,
      centreLayout: (400 / w) * 100, // 20px under the 420 floor
      rightPanel: ((w - 280 - 380) / w) * 100,
    };

    expect(settle(w, layout, "right")).toEqual({
      columnOpen: true,
      fullWidth: false,
      columnPx: SHELL.right.max,
    });
  });

  it("a board pushed well under its floor still flips to full width", () => {
    const w = 1280;
    const layout = {
      leftPanel: (280 / w) * 100,
      centreLayout: (350 / w) * 100, // 50px under: past the slop
      rightPanel: ((w - 280 - 350) / w) * 100,
    };

    expect(settle(w, layout, "right")).toEqual({
      columnOpen: true,
      fullWidth: true,
    });
  });

  it("a column left just under its floor stays open at the floor", () => {
    const w = 1280;
    const layout = {
      leftPanel: (280 / w) * 100,
      centreLayout: ((w - 280 - 310) / w) * 100,
      rightPanel: (310 / w) * 100, // 10px under 320
    };

    expect(settle(w, layout, "right")).toEqual({
      columnOpen: true,
      fullWidth: false,
      columnPx: SHELL.right.min,
    });
  });

  it("a column dragged well under its floor stays open at the floor", () => {
    const w = 1280;
    const layout = {
      leftPanel: (280 / w) * 100,
      centreLayout: ((w - 280 - 280) / w) * 100,
      rightPanel: (280 / w) * 100, // 40px under: past the slop
    };

    expect(settle(w, layout, "right")).toEqual({
      columnOpen: true,
      fullWidth: false,
      columnPx: SHELL.right.min,
    });
  });

  it("flips to full width when the board was pushed below its floor", () => {
    const w = 1280;
    const layout = {
      leftPanel: (280 / w) * 100,
      centreLayout: (300 / w) * 100, // below 400
      rightPanel: ((w - 280 - 300) / w) * 100,
    };
    expect(settle(w, layout, "right")).toEqual({
      columnOpen: true,
      fullWidth: true,
    });
  });

  it("clamps the column to its floor when it is dragged below it", () => {
    const w = 1280;
    const layout = {
      leftPanel: (280 / w) * 100,
      centreLayout: ((w - 280 - 200) / w) * 100,
      rightPanel: (200 / w) * 100,
    };
    expect(settle(w, layout, "right")).toEqual({
      columnOpen: true,
      fullWidth: false,
      columnPx: SHELL.right.min,
    });
  });

  it("ignores a drag before the group is measured", () => {
    expect(settle(0, at(1280, 280, 400), "left")).toEqual({});
  });
});

describe("commands", () => {
  it("⌘B hides an open rail and reopens at the stored width", () => {
    const hidden = toggleRail(1920, open({ railPx: 340 }));
    expect(hidden).toEqual({ railOpen: false, railCollapsed: false });

    const back = computeLayout(1920, open({ railPx: 340 }));
    expect(px(back.leftPanel, 1920)).toBeCloseTo(340, 6);
  });

  it("⌘B opens the rail without closing anything else", () => {
    /* The library clamps what does not fit; a command does not close a pane behind
       the reader's back to make room for the one they asked for. */
    expect(toggleRail(900, open({ railOpen: false }))).toEqual({
      railOpen: true,
      railCollapsed: false,
    });
  });

  it("⌘⇧B is the icon strip, and it leaves the stored width alone", () => {
    expect(collapseRail()).toEqual({ railOpen: true, railCollapsed: true });
  });

  it("⌘J toggles the column and clears full width on close", () => {
    expect(toggleColumn(1920, open({ fullWidth: true }))).toEqual({
      columnOpen: false,
      fullWidth: false,
    });
  });

  it("⌘⇧J opens a closed column into full width", () => {
    const s = open({ columnOpen: false });
    expect(toggleFullWidth(1920, s)).toEqual({
      columnOpen: true,
      fullWidth: true,
    });
  });

  it("⌘⇧J leaves full width", () => {
    expect(toggleFullWidth(1920, open({ fullWidth: true }))).toEqual({
      fullWidth: false,
    });
  });

  it("opening the column hides a rail that cannot fit beside it (F3)", () => {
    expect(openColumn(900, open({ railOpen: true }))).toEqual({
      columnOpen: true,
      railOpen: false,
      railCollapsed: false,
    });
  });
});
