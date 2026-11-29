import { clampWidth } from "@/lib/railMetrics";
import { RAIL } from "@/lib/railMetrics";
import { isVisibleMode, type SidebarMode } from "@/lib/sidebarMode";

import type { AppConfig } from "../types";
import type { LeftPanelState } from "@/stores/panelStateTypes";

type Set = (
  partial: Partial<AppConfig> | ((state: AppConfig) => Partial<AppConfig>),
) => void;

/**
 * The rail, as one slice of `appearance.sidebar`.
 *
 * Three modes, and a preview that is a flag rather than a fourth: `hovering` opens
 * nothing, reserves nothing, and survives a command that re-asserts the mode it
 * already has — which is what the shell does after every drag and every resize.
 */
export function createSidebarSlice(
  set: Set,
  get: () => AppConfig,
  initial: Pick<
    LeftPanelState,
    "mode" | "width" | "lastVisible" | "boardsOpen"
  >,
): LeftPanelState {
  const patch =
    (change: Partial<LeftPanelState>) =>
    (state: AppConfig): Partial<AppConfig> => ({
      appearance: {
        ...state.appearance,
        sidebar: { ...state.appearance.sidebar, ...change },
      },
    });

  const sidebar = () => get().appearance.sidebar;

  return {
    mode: initial.mode,
    width: initial.width,
    lastVisible: initial.lastVisible,
    boardsOpen: initial.boardsOpen,
    hovering: false,
    resizing: false,

    /*
     * Asking for the mode it already has is not a change, and must not carry a
     * change's side effects: `hovering` is the preview, and a command that
     * re-asserts "hidden" (the shell commits after every drag and every resize)
     * would otherwise end a preview the pointer is still in.
     */
    setMode: (mode: SidebarMode) => {
      if (sidebar().mode === mode) return;

      set(
        patch({
          mode,
          hovering: false,
          ...(isVisibleMode(mode) ? { lastVisible: mode } : {}),
        }),
      );
    },

    setWidth: (width: number) => set(patch({ width: clampWidth(width) })),
    setHovering: (hovering: boolean) => set(patch({ hovering })),
    setResizing: (resizing: boolean) => set(patch({ resizing })),

    toggleCollapsed: () => {
      const { mode, lastVisible } = sidebar();
      const next: SidebarMode = mode === "expanded" ? "collapsed" : "expanded";

      set(
        patch({
          mode: next,
          hovering: false,
          lastVisible: isVisibleMode(next) ? next : lastVisible,
        }),
      );
    },

    collapse: () => set(patch({ mode: "collapsed", hovering: false })),
    expand: () =>
      set(
        patch({
          mode: "expanded",
          hovering: false,
          lastVisible: "expanded",
        }),
      ),
    hide: () => set(patch({ mode: "hidden", hovering: false })),

    /*
     * The one toggle: ⌘B, and the navbar button while the rail is hidden.
     * Pressing it with the rail collapsed used to be a no-op, which reads as a
     * broken shortcut, so collapsed now opens.
     */
    toggleHidden: () => {
      const { mode, lastVisible } = sidebar();

      if (mode === "hidden") {
        set(patch({ mode: lastVisible, hovering: false }));
        return;
      }

      if (mode === "collapsed") {
        set(
          patch({
            mode: "expanded",
            hovering: false,
            lastVisible: "expanded",
          }),
        );
        return;
      }

      set(patch({ mode: "collapsed", hovering: false }));
    },

    openFromPreview: () =>
      set(
        patch({
          mode: "expanded",
          hovering: false,
          lastVisible: "expanded",
        }),
      ),

    toggleOpenHidden: () => {
      const { mode, lastVisible } = sidebar();

      if (mode === "hidden") {
        set(patch({ mode: lastVisible, hovering: false }));
        return;
      }

      set(patch({ mode: "hidden", hovering: false }));
    },

    /* Only a rail that is off the page previews; the mode does not change. */
    peek: () => {
      if (sidebar().mode !== "hidden") return;
      set(patch({ hovering: true }));
    },
    unpeek: () => set(patch({ hovering: false })),

    toggleBoards: () =>
      set((state) =>
        patch({ boardsOpen: !state.appearance.sidebar.boardsOpen })(state),
      ),
    openBoards: () => set(patch({ boardsOpen: true })),
    closeBoards: () => set(patch({ boardsOpen: false })),
  };
}

/** The width a rail opens at when nothing has been stored. */
export const SIDEBAR_WIDTH_DEFAULT = RAIL.DEFAULT;
