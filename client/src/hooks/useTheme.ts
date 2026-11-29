import { useAppConfig } from "@/stores/appConfig";

/**
 * The theme, as the app sees it.
 *
 * Read-only on purpose. `installThemeMatcher()` in `main.tsx` is the one place
 * that writes `<html>`, so a component calling this can re-render on a change
 * but can never start a second writer or a second OS listener — which is
 * exactly what this hook used to do from `AuthLayout` and `GuestRoute`.
 *
 * It returns `setMode` so a control can still ask for a change; that call goes
 * through the store, not through here.
 */
export function useTheme() {
  const mode = useAppConfig((state) => state.appearance.theme.mode);
  const theme = useAppConfig((state) => state.appearance.theme.theme);
  const setMode = useAppConfig((state) => state.appearance.theme.setMode);

  return { mode, theme, setMode };
}
