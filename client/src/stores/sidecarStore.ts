import { create } from "zustand";

export type SidecarSection =
  | "overview"
  | "tasks"
  | "media"
  | "review"
  | "swarm"
  | "code"
  | "files"
  | "browser"
  | "plugins";

export interface CenterTab {
  id: string;
  title: string;
  kind?: "doc" | "board" | "workspace";
}

interface SidecarState {
  activeSection: SidecarSection;
  setActiveSection: (section: SidecarSection) => void;
  tabs: CenterTab[];
  activeTabId: string | null;
  addTab: (tab?: Partial<CenterTab>) => void;
  closeTab: (id: string) => void;
  setActiveTabId: (id: string | null) => void;
}

export const useSidecarStore = create<SidecarState>((set) => ({
  activeSection: "overview",
  setActiveSection: (activeSection) => set({ activeSection }),
  tabs: [{ id: "constraints", title: "constraints.md", kind: "doc" }],
  activeTabId: "constraints",
  addTab: (tab) =>
    set((state) => {
      const id = tab?.id ?? `tab-${Date.now()}`;
      const existing = state.tabs.find((t) => t.id === id);
      if (existing) {
        return { activeTabId: existing.id };
      }
      const nextTab: CenterTab = {
        id,
        title: tab?.title ?? `Untitled-${state.tabs.length + 1}.md`,
        kind: tab?.kind ?? "doc",
      };
      return {
        tabs: [...state.tabs, nextTab],
        activeTabId: nextTab.id,
      };
    }),
  closeTab: (id) =>
    set((state) => {
      const next = state.tabs.filter((t) => t.id !== id);
      const nextActive =
        state.activeTabId === id
          ? (next[next.length - 1]?.id ?? null)
          : state.activeTabId;
      return { tabs: next, activeTabId: nextActive };
    }),
  setActiveTabId: (activeTabId) => set({ activeTabId }),
}));
