import type { AppConfig, FontsSlice, InterfaceFont } from "../types";

/**
 * The fonts, as one slice.
 *
 * Three faces ship (`DESIGN.md` → *Type*): Inter for the interface, Plus Jakarta for
 * headings, JetBrains Mono for numbers. Which of them draws the interface is a
 * reader's choice; the other two are not — a heading face on 13px body text is a
 * different product, not a preference.
 *
 * `systemFont` wins over `interfaceFont` when it is on: it means "the OS's stack",
 * and a stack is not one of ours to pick.
 */
export function createFontsSlice(
  set: (
    partial: Partial<AppConfig> | ((state: AppConfig) => Partial<AppConfig>),
  ) => void,
): FontsSlice {
  return {
    interfaceFont: "inter",
    systemFont: false,

    setInterfaceFont: (interfaceFont: InterfaceFont) =>
      set((state) => ({
        appearance: {
          ...state.appearance,
          fonts: { ...state.appearance.fonts, interfaceFont },
        },
      })),

    setSystemFont: (systemFont: boolean) =>
      set((state) => ({
        appearance: {
          ...state.appearance,
          fonts: { ...state.appearance.fonts, systemFont },
        },
      })),
  };
}
