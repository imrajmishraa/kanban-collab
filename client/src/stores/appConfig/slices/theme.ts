import { applyThemeWithReveal } from "@/lib/themeReveal";
import {
  applyTheme,
  readStoredMode,
  resolveTheme,
  watchSystemTheme,
  type Theme,
  type ThemeMode,
} from "@/lib/theme";

import type { AppConfig, ThemeSlice } from "../types";

/**
 * The theme, as one slice of the app's config.
 *
 * The choice and the resolved theme are two fields because they are two different
 * answers: `mode` is what the control shows, `theme` is what the document is. With
 * `mode: "system"` they disagree the moment the OS changes, and the control must
 * keep saying "system".
 */

/* The first render has to agree with `<html>`, which `index.html` painted before
   this module existed. So the initial state is the stored choice, not a fixed
   default: with nothing stored, `"system"` resolves to the OS, which is the same
   answer the pre-paint script reached. */
const initialMode = readStoredMode() ?? "system";

export function createThemeSlice(
  set: (
    partial: Partial<AppConfig> | ((state: AppConfig) => Partial<AppConfig>),
  ) => void,
  get: () => AppConfig,
): ThemeSlice {
  return {
    mode: initialMode,
    theme: resolveTheme(initialMode),

    setMode: (mode: ThemeMode, origin?: HTMLElement | null) => {
      const theme = resolveTheme(mode);

      /* Re-picking what is already on screen (the active swatch, or "system" when
         the OS agrees) must not start a reveal: nothing would change under it, yet
         the transition would hold both snapshot layers for the full 1.5–2s and the
         next real click would land on top of it. A deliberate choice is revealed;
         the OS changing under us is not, because there is no control to start the
         circle from. */
      if (get().appearance.theme.theme !== theme) {
        applyThemeWithReveal(() => applyTheme(theme), origin);
      }

      set((state) => ({
        appearance: {
          ...state.appearance,
          theme: { ...state.appearance.theme, mode, theme },
        },
      }));
    },
  };
}

/* ── the binding ─────────────────────────────────────────────────────────
   Installed once, from `main.tsx`, before the first render. */

let uninstall: (() => void) | null = null;
/** The store the current binding points at, so a second store gets its own. */
let boundTo: unknown = null;

/**
 * Binds `<html>` to the matcher: applies the stored theme (or the OS when nothing
 * is stored) and keeps following the OS while the mode is `"system"`.
 *
 * One listener at a time. Picking a side stops the OS from having a say; picking
 * "system" again hands it back. Either way the class itself is written by `setMode`,
 * through the reveal — this only moves the listener.
 *
 * @param store  the app's store, so this file owns no second copy of it
 * @returns a teardown, for tests and for HMR
 */
export function installThemeMatcher(store: {
  getState: () => AppConfig;
  setState: (partial: Partial<AppConfig>) => void;
  subscribe: (
    listener: (state: AppConfig, previous: AppConfig) => void,
  ) => () => void;
}): () => void {
  if (uninstall && boundTo === store) return uninstall;

  /* A different store means a different world — a test, a second app instance —
     so the old binding is torn down rather than answering for a store it cannot
     see. */
  if (uninstall) {
    uninstall();
  }
  boundTo = store;

  let stopWatching: (() => void) | null = null;

  const show = (theme: Theme) => {
    applyTheme(theme);
    store.setState({
      appearance: {
        ...store.getState().appearance,
        theme: { ...store.getState().appearance.theme, theme },
      },
    });
  };

  /* The OS changing under us is not a choice, so it must not run the reveal:
     there is no control to start the circle from. */
  const repoint = (mode: ThemeMode) => {
    stopWatching?.();
    stopWatching = mode === "system" ? watchSystemTheme(show) : null;
  };

  const mode = store.getState().appearance.theme.mode;
  show(resolveTheme(mode));
  repoint(mode);

  const unsubscribe = store.subscribe((state, previous) => {
    if (state.appearance.theme.mode !== previous.appearance.theme.mode) {
      repoint(state.appearance.theme.mode);
    }
  });

  uninstall = () => {
    unsubscribe();
    stopWatching?.();
    stopWatching = null;
    uninstall = null;
    boundTo = null;
  };

  return uninstall;
}
