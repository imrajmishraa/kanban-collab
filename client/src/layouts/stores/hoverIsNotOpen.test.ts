// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
 * A preview is not an open rail.
 *
 * Reading a preview as open made the pane reserve the rail's width for a glance, so
 * the board moved for a hover. The mode is the only thing that decides "open": the
 * `hovering` flag cannot, and there is no preview mode to mistake for one.
 */

const setModeSpy = vi.fn();

/* One store, two areas: `readShellState` reads the rail's and the column's. */
vi.mock("@/stores/appConfig", () => ({
  useAppConfig: {
    getState: () => ({
      appearance: { sidebar: { mode: "hidden", hovering: true, width: 288 } },
      layout: {
        main: {
          centre: { scrollTop: 0 },
          right: { mode: "panel", width: 400, level: "normal" },
        },
      },
    }),
  },
}));

import { useAppConfig } from "@/stores/appConfig";
import { readShellState } from "./layoutShellStore";

beforeEach(() => setModeSpy.mockClear());
afterEach(() => vi.restoreAllMocks());

describe("readShellState", () => {
  it("does not read a preview as an open rail", () => {
    const store = useAppConfig as unknown as {
      getState: () => {
        appearance: { sidebar: { mode: string; hovering: boolean } };
      };
    };
    const original = store.getState;
    store.getState = () => ({
      appearance: { sidebar: { mode: "hidden", hovering: true } },
      layout: {
        main: { right: { mode: "panel", width: 400, level: "normal" } },
      },
    });

    expect(readShellState().railOpen).toBe(false);

    store.getState = original;
  });

  it("still reads open and collapsed as open", () => {
    const store = useAppConfig as unknown as {
      getState: () => {
        appearance: { sidebar: { mode: string; hovering?: boolean } };
      };
    };
    const original = store.getState;

    for (const mode of ["expanded", "collapsed"]) {
      store.getState = () => ({
        appearance: { sidebar: { mode } },
        layout: {
          main: { right: { mode: "panel", width: 400, level: "normal" } },
        },
      });
      expect(readShellState().railOpen).toBe(true);
    }

    store.getState = original;
  });
});
