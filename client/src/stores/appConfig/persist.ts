import { PANEL } from "@/components/layout/panelMetrics";
import { RAIL, clampWidth } from "@/lib/railMetrics";
import { isMode, isVisibleMode } from "@/lib/sidebarMode";
import {
  RIGHT_PANEL_DEFAULT,
  isMode as isPanelMode,
} from "@/stores/rightPanelTypes";
import type { ThemeMode } from "@/lib/theme";

import type { AppConfig, InterfaceFont, PersistedAppConfig } from "./types";

/**
 * What survives a reload, and how the keys written before this one are read.
 *
 * One key now — `app.config` — and one version. The four it replaces are read here
 * and none of them is deleted: a rollback to a previous build has to find its own
 * state where it left it.
 *
 *   kanban.panels       v1  the three panes, before the app had one config
 *   kanban-theme        v1  the theme, before it was a slice
 *   kanban.sidebar      v3  the rail, before the panes had one store
 *   kanban.right-panel  v2  the column, same
 *
 * Everything derived stays out: `hovering` is a glance, `level` is a gesture,
 * `resizing` is a moment, and the centre's scroll is where the page happened to be.
 */

const APP_CONFIG_KEY = "app.config";
const LEGACY_PANELS_KEY = "kanban.panels";
const LEGACY_SIDEBAR_KEY = "kanban.sidebar";
const LEGACY_RIGHT_KEY = "kanban.right-panel";
const LEGACY_THEME_KEY = "kanban-theme";

type Stored<T> = { state?: T } | T | undefined;

function read<T>(key: string): Stored<T> {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Stored<T>) : undefined;
  } catch {
    return undefined;
  }
}

const unwrap = <T>(stored: Stored<T>): Partial<T> | undefined => {
  if (!stored) return undefined;
  const wrapped = (stored as { state?: T }).state;
  return (wrapped ?? stored) as Partial<T>;
};

const num = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(Math.max(Math.round(value), min), max)
    : fallback;

const FONTS: readonly InterfaceFont[] = ["inter", "jakarta", "system"];

const font = (value: unknown): InterfaceFont =>
  FONTS.includes(value as InterfaceFont) ? (value as InterfaceFont) : "inter";

const themeMode = (value: unknown, fallback: ThemeMode): ThemeMode =>
  value === "light" || value === "dark" || value === "system"
    ? value
    : fallback;

export interface LegacyConfig {
  sidebar: {
    mode: "collapsed" | "expanded" | "hidden";
    width: number;
    lastVisible: "collapsed" | "expanded";
    boardsOpen: boolean;
  };
  right: {
    mode: "off" | "panel";
    width: number;
    section: "empty" | "tips";
  };
  theme: ThemeMode;
}

/**
 * The choices the older keys hold, in the shape the new store wants.
 *
 * Read newest first: a key that has an answer wins, and the ones before it fill the
 * gaps. A reader who never had a column still gets the default, not `off` — the
 * column is on for everyone since E2.
 */
export function readLegacyConfig(): LegacyConfig {
  const panels = unwrap<{
    leftPanel?: Record<string, unknown>;
    rightPanel?: Record<string, unknown>;
  }>(read(LEGACY_PANELS_KEY));

  const sidebar = unwrap<Record<string, unknown>>(read(LEGACY_SIDEBAR_KEY));
  const right = unwrap<Record<string, unknown>>(read(LEGACY_RIGHT_KEY));

  const railMode = panels?.leftPanel?.mode ?? sidebar?.mode;
  const railWidth = panels?.leftPanel?.width ?? sidebar?.width;
  const railLast = panels?.leftPanel?.lastVisible ?? sidebar?.lastVisible;

  const columnMode = panels?.rightPanel?.mode ?? right?.mode;
  const columnWidth = panels?.rightPanel?.width ?? right?.width;
  const columnSection = panels?.rightPanel?.section ?? right?.section;

  const storedTheme = unwrap<{ mode?: unknown; theme?: unknown }>(
    read(LEGACY_THEME_KEY),
  );

  return {
    sidebar: {
      mode: isMode(railMode) ? railMode : "expanded",
      width: clampWidth(num(railWidth, RAIL.MIN, RAIL.MAX, RAIL.DEFAULT)),
      lastVisible: isVisibleMode(railLast) ? railLast : "expanded",
      boardsOpen: panels?.leftPanel?.boardsOpen !== false,
    },
    right: {
      mode: isPanelMode(columnMode) ? columnMode : RIGHT_PANEL_DEFAULT,
      width: num(columnWidth, PANEL.MIN, PANEL.MAX, PANEL.DEFAULT),
      section: columnSection === "tips" ? "tips" : "empty",
    },
    /* v0 of the theme key stored the resolved theme, with no notion of system. */
    theme: themeMode(
      storedTheme?.mode ??
        (storedTheme?.theme === "light" ? "light" : undefined),
      "system",
    ),
  };
}

/** The stored shape, named once so `merge` does not repeat it. */
type SavedAppearance = NonNullable<PersistedAppConfig["appearance"]>;
type SavedSidebar = Partial<NonNullable<SavedAppearance["sidebar"]>>;
type SavedFonts = Partial<NonNullable<SavedAppearance["fonts"]>>;
type SavedTheme = Partial<NonNullable<SavedAppearance["theme"]>>;
type SavedRight = Partial<
  NonNullable<PersistedAppConfig["layout"]["main"]["right"]>
>;

/** Choices only. A payload that grows a glance is a payload that restores one. */
export const appConfigPersist = {
  partialize: (state: AppConfig): PersistedAppConfig => ({
    platform: state.platform,
    appearance: {
      sidebar: {
        mode: state.appearance.sidebar.mode,
        width: state.appearance.sidebar.width,
        lastVisible: state.appearance.sidebar.lastVisible,
        boardsOpen: state.appearance.sidebar.boardsOpen,
      },
      fonts: {
        interfaceFont: state.appearance.fonts.interfaceFont,
        systemFont: state.appearance.fonts.systemFont,
      },
      theme: { mode: state.appearance.theme.mode },
    },
    layout: {
      main: {
        right: {
          mode: state.layout.main.right.mode,
          width: state.layout.main.right.width,
          section: state.layout.main.right.section,
        },
      },
    },
  }),

  /**
   * Validate what came out of storage instead of trusting it: a payload can be
   * hand-edited, half-written by a build that crashed, or older than this shape.
   * Anything that fails a check falls back to the value the store already holds.
   */
  merge: (persisted: unknown, current: AppConfig): AppConfig => {
    const saved = (persisted ?? {}) as Partial<PersistedAppConfig>;
    const appearance = (saved.appearance ?? {}) as SavedAppearance;
    const rail: SavedSidebar = appearance.sidebar ?? {};
    const fonts: SavedFonts = appearance.fonts ?? {};
    const theme: SavedTheme = appearance.theme ?? {};
    const column: SavedRight = saved.layout?.main?.right ?? {};

    return {
      ...current,
      platform: "kanban",
      appearance: {
        sidebar: {
          ...current.appearance.sidebar,
          mode: isMode(rail.mode) ? rail.mode : current.appearance.sidebar.mode,
          width: clampWidth(
            num(
              rail.width,
              RAIL.MIN,
              RAIL.MAX,
              current.appearance.sidebar.width,
            ),
          ),
          lastVisible: isVisibleMode(rail.lastVisible)
            ? rail.lastVisible
            : current.appearance.sidebar.lastVisible,
          boardsOpen:
            typeof rail.boardsOpen === "boolean"
              ? rail.boardsOpen
              : current.appearance.sidebar.boardsOpen,
        },
        fonts: {
          ...current.appearance.fonts,
          interfaceFont: font(fonts.interfaceFont),
          systemFont:
            typeof fonts.systemFont === "boolean"
              ? fonts.systemFont
              : current.appearance.fonts.systemFont,
        },
        theme: {
          ...current.appearance.theme,
          /* No theme in the payload is not "system": the slice's own initial mode
             already read the older key, and that answer must survive the merge. */
          mode: themeMode(theme.mode, current.appearance.theme.mode),
        },
      },
      layout: {
        main: {
          centre: current.layout.main.centre,
          right: {
            ...current.layout.main.right,
            mode: isPanelMode(column.mode)
              ? column.mode
              : current.layout.main.right.mode,
            width: num(
              column.width,
              PANEL.MIN,
              PANEL.MAX,
              current.layout.main.right.width,
            ),
            section:
              column.section === "tips" || column.section === "empty"
                ? column.section
                : current.layout.main.right.section,
          },
        },
      },
    };
  },
};

export const APP_CONFIG_STORAGE_KEY = APP_CONFIG_KEY;
