// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";

import { RAIL } from "@/lib/railMetrics";
import { PANEL } from "@/components/layout/panelMetrics";
import { appConfigPersist, readLegacyConfig } from "@/stores/appConfig/persist";
import { useAppConfig } from "@/stores/appConfig";

/**
 * One store, two areas: `appearance` (the rail, the fonts, the theme) and
 * `layout.main` (the board and the column that reads it).
 *
 * These tests are about the three things a store like this gets wrong: a write to
 * one slice moving another, a reload restoring something that was never a choice,
 * and a payload from an older build landing unvalidated.
 */

const rail = () => useAppConfig.getState().appearance.sidebar;
const fonts = () => useAppConfig.getState().appearance.fonts;
const column = () => useAppConfig.getState().layout.main.right;
const board = () => useAppConfig.getState().layout.main.centre;

beforeEach(() => {
  useAppConfig.setState((state) => ({
    appearance: {
      ...state.appearance,
      sidebar: {
        ...state.appearance.sidebar,
        mode: "expanded",
        width: RAIL.DEFAULT,
        lastVisible: "expanded",
        hovering: false,
        resizing: false,
        boardsOpen: true,
      },
    },
    layout: {
      main: {
        centre: { ...state.layout.main.centre, scrollTop: 0 },
        right: {
          ...state.layout.main.right,
          mode: "panel",
          width: PANEL.DEFAULT,
          level: "normal",
          section: "empty",
        },
      },
    },
  }));
});

describe("the rail", () => {
  it("does not end a preview when it is asked for the mode it already has", () => {
    rail().setMode("hidden");
    rail().setHovering(true);

    /* The shell commits its layout after every drag and resize. That commit asks
       for "hidden" again — and must not close the preview the pointer is in. */
    rail().setMode("hidden");

    expect(rail().hovering).toBe(true);
    expect(rail().mode).toBe("hidden");
  });

  it("previews only a rail that is off the page", () => {
    rail().peek();
    expect(rail().hovering).toBe(false);

    rail().setMode("hidden");
    rail().peek();
    expect(rail().hovering).toBe(true);
  });

  it("clamps the width on the way in", () => {
    rail().setWidth(9_000);
    expect(rail().width).toBe(RAIL.MAX);

    rail().setWidth(1);
    expect(rail().width).toBe(RAIL.MIN);
  });

  it("remembers the last visible mode, and never the hidden one", () => {
    rail().setMode("collapsed");
    expect(rail().lastVisible).toBe("collapsed");

    rail().setMode("hidden");
    expect(rail().lastVisible).toBe("collapsed");

    rail().toggleOpenHidden();
    expect(rail().mode).toBe("collapsed");
  });

  it("treats a collapsed toggle as a way back out", () => {
    rail().setMode("collapsed");
    rail().toggleHidden();

    expect(rail().mode).toBe("expanded");
  });
});

describe("the column", () => {
  it("drops the level when the column closes, so a reopen is not full width", () => {
    column().setLevel("remaining");
    column().setMode("off");

    expect(column().level).toBe("normal");
    expect(column().mode).toBe("off");
  });

  it("clamps the width to the panel's range", () => {
    column().setWidth(5_000);
    expect(column().width).toBe(PANEL.MAX);

    column().setWidth(1);
    expect(column().width).toBe(PANEL.MIN);
  });

  it("toggles between the remaining width and the stored one", () => {
    column().toggleLevel();
    expect(column().level).toBe("remaining");

    column().toggleLevel();
    expect(column().level).toBe("normal");
  });

  it("hides a rail wider than its default when the column is toggled", () => {
    rail().setWidth(RAIL.DEFAULT + 40);
    column().setMode("off");
    column().toggle();

    expect(rail().mode).toBe("hidden");
    expect(column().mode).toBe("panel");
  });

  it("leaves a rail at its default alone when the column is toggled", () => {
    rail().setWidth(RAIL.DEFAULT);
    column().setMode("off");
    column().toggle();

    expect(rail().mode).toBe("expanded");
    expect(column().mode).toBe("panel");
  });
});

describe("the board", () => {
  it("keeps the scroll position and never stores a negative one", () => {
    board().setScrollTop(420);
    expect(board().scrollTop).toBe(420);

    board().setScrollTop(-10);
    expect(board().scrollTop).toBe(0);
  });

  it("is the only slice a board write touches", () => {
    const before = { rail: rail(), column: column(), fonts: fonts() };
    board().setScrollTop(120);

    expect(rail()).toEqual(before.rail);
    expect(column()).toEqual(before.column);
    expect(fonts()).toEqual(before.fonts);
  });
});

describe("the fonts", () => {
  it("takes a face from the list and nothing else", () => {
    fonts().setInterfaceFont("jakarta");
    expect(fonts().interfaceFont).toBe("jakarta");

    fonts().setSystemFont(true);
    expect(fonts().systemFont).toBe(true);
  });
});

describe("what survives a reload", () => {
  it("keeps the choices and nothing else", () => {
    rail().setHovering(true);
    rail().setResizing(true);
    column().setLevel("remaining");
    board().setScrollTop(300);

    const saved = appConfigPersist.partialize(useAppConfig.getState());

    expect(saved.platform).toBe("kanban");
    expect(saved.appearance.sidebar).toEqual({
      mode: "expanded",
      width: RAIL.DEFAULT,
      lastVisible: "expanded",
      boardsOpen: true,
    });
    expect(saved.appearance.theme).toEqual({ mode: expect.any(String) });
    expect(saved.layout.main.right).toEqual({
      mode: "panel",
      width: PANEL.DEFAULT,
      section: "empty",
    });

    const written = JSON.stringify(saved);
    expect(written).not.toContain("hovering");
    expect(written).not.toContain("remaining");
    expect(written).not.toContain("scrollTop");
  });

  it("validates a hand-edited payload instead of trusting it", () => {
    const merged = appConfigPersist.merge(
      {
        platform: "something-else",
        appearance: {
          sidebar: { mode: "sideways", width: 4, lastVisible: "hidden" },
          fonts: { interfaceFont: "comic-sans", systemFont: "yes" },
          theme: { mode: "sepia" },
        },
        layout: {
          main: { right: { mode: "half", width: "wide", section: "nothing" } },
        },
      },
      useAppConfig.getState(),
    );

    expect(merged.platform).toBe("kanban");
    expect(merged.appearance.sidebar.mode).toBe("expanded");
    expect(merged.appearance.sidebar.width).toBe(RAIL.MIN);
    expect(merged.appearance.sidebar.lastVisible).toBe("expanded");
    expect(merged.appearance.fonts.interfaceFont).toBe("inter");
    /* A non-boolean is refused; the value the store already held stays. */
    expect(typeof merged.appearance.fonts.systemFont).toBe("boolean");
    expect(merged.appearance.theme.mode).toBe("system");
    expect(merged.layout.main.right.mode).toBe("panel");
    expect(merged.layout.main.right.width).toBe(PANEL.DEFAULT);
    expect(merged.layout.main.right.section).toBe("empty");
  });

  it("reads the keys the stores before it wrote, and leaves them alone", () => {
    window.localStorage.setItem(
      "kanban.panels",
      JSON.stringify({
        state: {
          leftPanel: {
            mode: "collapsed",
            width: 300,
            lastVisible: "collapsed",
            boardsOpen: false,
          },
          rightPanel: { mode: "off", width: 500, section: "tips" },
        },
        version: 1,
      }),
    );
    window.localStorage.setItem(
      "kanban-theme",
      JSON.stringify({ state: { mode: "light" }, version: 1 }),
    );

    const legacy = readLegacyConfig();

    expect(legacy.sidebar).toEqual({
      mode: "collapsed",
      width: 300,
      lastVisible: "collapsed",
      boardsOpen: false,
    });
    expect(legacy.right).toEqual({ mode: "off", width: 500, section: "tips" });
    expect(legacy.theme).toBe("light");

    /* A rollback to the previous build has to find its own state where it left it. */
    expect(window.localStorage.getItem("kanban.panels")).not.toBeNull();
    expect(window.localStorage.getItem("kanban-theme")).not.toBeNull();
  });

  it("reads the theme key's first shape, which stored the resolved theme", () => {
    window.localStorage.setItem(
      "kanban-theme",
      JSON.stringify({ state: { theme: "light" }, version: 0 }),
    );

    expect(readLegacyConfig().theme).toBe("light");
  });
});
