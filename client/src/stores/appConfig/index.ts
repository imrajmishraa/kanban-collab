import { create } from "zustand";
import { persist } from "zustand/middleware";

import { createFontsSlice } from "./slices/fonts";
import { createCentreSlice, createRightSlice } from "./slices/main";
import { createSidebarSlice } from "./slices/sidebar";
import { createThemeSlice } from "./slices/theme";
import {
  APP_CONFIG_STORAGE_KEY,
  appConfigPersist,
  readLegacyConfig,
} from "./persist";
import type { AppConfig } from "./types";

/**
 * The app's one store.
 *
 * `appearance` is what it looks like — the rail, the fonts, the theme — and
 * `layout` is where the panes are. The rail is a top-level pane; the column is not,
 * it lives in `layout.main` beside the board, because that is what the main area is.
 *
 * Written under one key, so a reload restores one object. Every slice is a factory
 * in `./slices`, which keeps this file to the composition and nothing else.
 */

/** The choices the keys before this one wrote, read once at module load. */
const legacy = readLegacyConfig();

export const useAppConfig = create<AppConfig>()(
  persist(
    (set, get) => ({
      platform: "kanban",

      appearance: {
        sidebar: createSidebarSlice(set, get, legacy.sidebar),
        fonts: createFontsSlice(set),
        theme: createThemeSlice(set, get),
      },

      layout: {
        main: {
          centre: createCentreSlice(set),
          right: createRightSlice(set, get, legacy.right),
        },
      },
    }),
    {
      name: APP_CONFIG_STORAGE_KEY,
      version: 1,
      ...appConfigPersist,
    },
  ),
);

export type { AppConfig, FontsSlice, InterfaceFont, ThemeSlice } from "./types";
export { INTERFACE_FONTS } from "./types";
export { installThemeMatcher } from "./slices/theme";
export { PANEL_MODE_DEFAULT } from "./slices/main";
export { SIDEBAR_WIDTH_DEFAULT } from "./slices/sidebar";
export { readLegacyConfig } from "./persist";
export type { LegacyConfig } from "./persist";
