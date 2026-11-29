import { PANEL } from "@/components/layout/panelMetrics";
import { RAIL } from "@/lib/railMetrics";
import { RIGHT_PANEL_DEFAULT } from "@/stores/rightPanelTypes";

import type { AppConfig } from "../types";
import type { MainPanelState, RightPanelState } from "@/stores/panelStateTypes";

type Set = (
  partial: Partial<AppConfig> | ((state: AppConfig) => Partial<AppConfig>),
) => void;

/**
 * The main area, as `layout.main`.
 *
 * The column lives here rather than beside the rail, because that is what it is: the
 * main area is the board and the column that reads it, and the rail is the only
 * thing next to it. The centre's own state is one number — where the reader had
 * scrolled to — and the column's is its mode, width, level and section.
 */

/* The rail's default width, named here so the rule below reads as a sentence. */
const SIDEBAR_DEFAULT = RAIL.DEFAULT;

export function createCentreSlice(set: Set): MainPanelState {
  return {
    scrollTop: 0,
    setScrollTop: (scrollTop: number) =>
      set((state) => ({
        layout: {
          ...state.layout,
          main: {
            ...state.layout.main,
            centre: {
              ...state.layout.main.centre,
              scrollTop: Math.max(0, Math.round(scrollTop)),
            },
          },
        },
      })),
  };
}

export function createRightSlice(
  set: Set,
  get: () => AppConfig,
  initial: Pick<RightPanelState, "mode" | "width" | "section">,
): RightPanelState {
  const patch =
    (change: Partial<RightPanelState>) =>
    (state: AppConfig): Partial<AppConfig> => ({
      layout: {
        ...state.layout,
        main: {
          ...state.layout.main,
          right: { ...state.layout.main.right, ...change },
        },
      },
    });

  return {
    mode: initial.mode,
    width: initial.width,
    level: "normal",
    section: initial.section,

    setMode: (mode) =>
      set((state) =>
        patch({
          mode,
          /* Closing drops the level, or the next open would come back over the whole
             board. */
          level: mode === "off" ? "normal" : state.layout.main.right.level,
        })(state),
      ),

    setWidth: (width: number) =>
      set(
        patch({
          width: Math.min(Math.max(PANEL.MIN, Math.round(width)), PANEL.MAX),
        }),
      ),

    setLevel: (level) => set(patch({ level })),
    setSection: (section) => set(patch({ section })),

    toggleLevel: () =>
      set((state) =>
        patch({
          level:
            state.layout.main.right.level === "remaining"
              ? "normal"
              : "remaining",
        })(state),
      ),

    /*
     * The column's one toggle, and the rail's bill for it.
     *
     * A rail wider than its default is the reader saying they want room; opening the
     * column next to it would take the board under its floor. So the rail gives way
     * first — hidden, not narrowed, because narrowing is a width the reader chose and
     * this is not a width change — and the column toggles too.
     */
    toggle: () =>
      set((state) => {
        const rail = state.appearance.sidebar;
        const gaveWay = rail.width > SIDEBAR_DEFAULT && rail.mode !== "hidden";

        const next = patch({
          mode: state.layout.main.right.mode === "off" ? "panel" : "off",
          level: "normal",
        })(state);

        if (!gaveWay) return next;

        return {
          ...next,
          appearance: {
            ...state.appearance,
            sidebar: { ...rail, mode: "hidden", hovering: false },
          },
        };
      }),
  };
}

/** `panel` is the column's default mode; named here so callers do not import it twice. */
export const PANEL_MODE_DEFAULT = RIGHT_PANEL_DEFAULT;
