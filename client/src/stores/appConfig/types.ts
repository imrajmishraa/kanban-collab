import type { Theme, ThemeMode } from "@/lib/theme";
import type {
  LeftPanelState,
  MainPanelState,
  RightPanelState,
} from "@/stores/panelStateTypes";

/**
 * The app's one store, and the shape it keeps.
 *
 * Two things it is not: it is not a store per feature (the 15 that came before are
 * being folded in one at a time), and it is not a mirror of the layout's markup. It
 * is the config a reader has chosen — appearance first, then where the panes sit —
 * written under one key so a reload restores one object rather than five.
 *
 * `appearance` is what the app looks like: the rail, the fonts, the theme.
 * `layout` is where the panes are. The rail is a top-level pane and the column is
 * not: it lives inside `layout.main`, because the column is part of the main area,
 * not a third sibling of the rail.
 */

/** The interface face, in the order the picker shows them. */
export type InterfaceFont = "inter" | "jakarta" | "system";

export const INTERFACE_FONTS: readonly InterfaceFont[] = [
  "inter",
  "jakarta",
  "system",
];

export interface FontsSlice {
  /** Which face the interface is drawn in. `system` means the OS's own. */
  interfaceFont: InterfaceFont;
  /** Follow the OS's font stack, whatever `interfaceFont` says. */
  systemFont: boolean;
  setInterfaceFont: (font: InterfaceFont) => void;
  setSystemFont: (on: boolean) => void;
}

export interface ThemeSlice {
  /** The user's choice, which is what the control shows. */
  mode: ThemeMode;
  /** The resolved theme, which is what the document shows. */
  theme: Theme;
  setMode: (mode: ThemeMode, origin?: HTMLElement | null) => void;
}

export interface SidebarAppearance {
  sidebar: LeftPanelState;
  fonts: FontsSlice;
  theme: ThemeSlice;
}

export interface MainLayout {
  centre: MainPanelState;
  right: RightPanelState;
}

export interface AppConfig {
  /** Written first, so a stored payload says which app wrote it. */
  platform: "kanban";
  appearance: SidebarAppearance;
  layout: { main: MainLayout };
}

/** What the persist middleware writes — choices only, never a glance or a gesture. */
export interface PersistedAppConfig {
  platform: "kanban";
  appearance: {
    sidebar: Pick<
      LeftPanelState,
      "mode" | "width" | "lastVisible" | "boardsOpen"
    >;
    fonts: Pick<FontsSlice, "interfaceFont" | "systemFont">;
    theme: Pick<ThemeSlice, "mode">;
  };
  layout: {
    main: { right: Pick<RightPanelState, "mode" | "width" | "section"> };
  };
}
