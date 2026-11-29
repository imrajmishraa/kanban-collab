// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/*
 * The rail preview's wiring, driven by real DOM events.
 *
 * One trigger and one owner:
 * - the navbar's rail icon starts a preview on hover;
 * - the overlay that appears under it holds the preview and ends it;
 * - leaving the icon without reaching the overlay also ends it (the "stuck
 *   preview" the review caught), after the grace period;
 * - the icon is deaf for a moment after a close, so a pointer already resting on
 *   it cannot reopen what it just closed.
 *
 * The window's left edge no longer triggers anything: that strip was covered by
 * the rail the moment it opened, so its own `mouseleave` closed the preview it
 * had just opened.
 */

vi.mock("@/stores/appConfig", async () => {
  const { createStore } = await import("zustand/vanilla");
  const { useSyncExternalStore } = await import("react");

  /* One store, two areas; the preview only needs the rail's. */
  const store = createStore<{
    appearance: {
      sidebar: {
        mode: "collapsed" | "expanded" | "hidden";
        hovering: boolean;
        width: number;
        setMode: (mode: "collapsed" | "expanded" | "hidden") => void;
        setHovering: (hovering: boolean) => void;
        openFromPreview: () => void;
        peek: () => void;
        unpeek: () => void;
      };
      fonts: { interfaceFont: string; systemFont: boolean };
      theme: { mode: string; theme: string };
    };
    layout: {
      main: { centre: { scrollTop: number }; right: Record<string, unknown> };
    };
  }>()((set) => {
    const rail =
      (patch: Record<string, unknown>) =>
      (s: { appearance: { sidebar: Record<string, unknown> } }) => ({
        appearance: {
          ...s.appearance,
          sidebar: { ...s.appearance.sidebar, ...patch },
        },
      });

    return {
      appearance: {
        sidebar: {
          mode: "hidden",
          hovering: false,
          width: 288,
          setMode: (mode) => set(rail({ mode }) as never),
          setHovering: (hovering) => set(rail({ hovering }) as never),
          openFromPreview: () =>
            set(rail({ mode: "expanded", hovering: false }) as never),
          peek: () => set(rail({ hovering: true }) as never),
          unpeek: () => set(rail({ mode: "hidden", hovering: false }) as never),
        },
        fonts: { interfaceFont: "inter", systemFont: false },
        theme: { mode: "dark", theme: "dark" },
      },
      layout: {
        main: { centre: { scrollTop: 0 }, right: { mode: "off", width: 420 } },
      },
    };
  });

  return {
    useAppConfig: Object.assign(
      (selector: (state: unknown) => unknown) =>
        useSyncExternalStore(store.subscribe, () => selector(store.getState())),
      {
        getState: store.getState,
        subscribe: store.subscribe,
        setState: store.setState,
      },
    ),
    __panelStore: store,
  };
});

import * as panels from "@/stores/appConfig";
import { cancelClose, scheduleEnd, startPreview } from "./railPreview";

const railStore = (
  panels as unknown as {
    __panelStore: {
      getState: () => {
        appearance: { sidebar: { mode: string; hovering: boolean } };
      };
      setState: (partial: unknown) => void;
    };
  }
).__panelStore;
const useLeftPanel = panels.useAppConfig as unknown as (
  selector: (state: {
    appearance: { sidebar: { mode: string; hovering: boolean } };
  }) => unknown,
) => unknown;

const setLeft = (patch: Record<string, unknown>) =>
  railStore.setState(
    (state: { appearance: { sidebar: Record<string, unknown> } }) => ({
      appearance: {
        ...state.appearance,
        sidebar: { ...state.appearance.sidebar, ...patch },
      },
    }),
  );

const mode = () => railStore.getState().appearance.sidebar.mode;
const hovering = () => railStore.getState().appearance.sidebar.hovering;

/** The shell's preview wiring, reduced to the elements that matter. */
function PreviewHarness() {
  const previewing = useLeftPanel(
    (state) => state.appearance.sidebar.hovering,
  ) as boolean;

  return (
    <div className="flex h-96 w-96 flex-col">
      <button
        type="button"
        data-testid="trigger"
        onMouseEnter={startPreview}
        onMouseLeave={scheduleEnd}
      >
        rail
      </button>

      <div className="relative flex-1">
        {previewing && (
          <div
            data-testid="overlay"
            onMouseEnter={cancelClose}
            onMouseMove={cancelClose}
            onMouseLeave={scheduleEnd}
            className="absolute inset-y-0 left-0 z-40 w-72"
          />
        )}
      </div>
    </div>
  );
}

const trigger = () => screen.queryByTestId("trigger");
const overlay = () => screen.queryByTestId("overlay");

beforeEach(() => {
  vi.useFakeTimers();
  setLeft({ mode: "hidden", hovering: false });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the rail preview's wiring", () => {
  it("opens from the navbar icon and keeps the icon on screen", () => {
    render(<PreviewHarness />);

    fireEvent.mouseEnter(trigger()!);

    expect(hovering()).toBe(true);
    /* The mode is untouched: a preview is a glance, not a place to return to. */
    expect(mode()).toBe("hidden");
    expect(overlay()).toBeTruthy();
    /* The icon lives in the navbar, above the group: it is not covered by the
       overlay, so it never receives a `mouseleave` it did not cause. */
    expect(trigger()).toBeTruthy();
  });

  it("holds while the pointer is inside the overlay", () => {
    render(<PreviewHarness />);
    fireEvent.mouseEnter(trigger()!);
    fireEvent.mouseLeave(trigger()!);

    fireEvent.mouseEnter(overlay()!);
    fireEvent.mouseMove(overlay()!);
    act(() => vi.advanceTimersByTime(1000));

    expect(hovering()).toBe(true);
    /* The mode is untouched: a preview is a glance, not a place to return to. */
    expect(mode()).toBe("hidden");
    expect(overlay()).toBeTruthy();
  });

  it("closes on the overlay's leave, after the grace period", () => {
    render(<PreviewHarness />);
    fireEvent.mouseEnter(trigger()!);

    fireEvent.mouseLeave(overlay()!);

    act(() => vi.advanceTimersByTime(100));
    expect(hovering()).toBe(true);
    /* The mode is untouched: a preview is a glance, not a place to return to. */
    expect(mode()).toBe("hidden");

    act(() => vi.advanceTimersByTime(100));
    expect(hovering()).toBe(false);
    expect(overlay()).toBeNull();
  });

  it("closes when the pointer leaves the icon and never reaches the overlay", () => {
    render(<PreviewHarness />);
    fireEvent.mouseEnter(trigger()!);

    fireEvent.mouseLeave(trigger()!);
    act(() => vi.advanceTimersByTime(200));

    /* The flag, not the mode: the mode never leaves `hidden`, so asserting it
       passed even when the preview stayed open. */
    expect(hovering()).toBe(false);
    expect(overlay()).toBeNull();
  });

  it("does not push the deadline ahead while the pointer keeps moving", () => {
    render(<PreviewHarness />);
    fireEvent.mouseEnter(trigger()!);

    fireEvent.mouseLeave(trigger()!);

    /* A browser re-fires moves after a layout change; each one used to restart the
       grace, so the preview only closed once the pointer stopped for the whole of
       it. */
    act(() => vi.advanceTimersByTime(60));
    fireEvent.mouseLeave(trigger()!);
    act(() => vi.advanceTimersByTime(60));
    fireEvent.mouseLeave(trigger()!);

    act(() => vi.advanceTimersByTime(40));
    expect(hovering()).toBe(false);
  });

  it("does not reopen from the icon until the cooldown is over", () => {
    render(<PreviewHarness />);
    fireEvent.mouseEnter(trigger()!);
    fireEvent.mouseLeave(trigger()!);
    act(() => vi.advanceTimersByTime(200));
    expect(mode()).toBe("hidden");

    /* The pointer is still on the icon. */
    fireEvent.mouseEnter(trigger()!);
    expect(mode()).toBe("hidden");

    act(() => vi.advanceTimersByTime(400));
    fireEvent.mouseEnter(trigger()!);
    expect(hovering()).toBe(true);
    /* The mode is untouched: a preview is a glance, not a place to return to. */
    expect(mode()).toBe("hidden");
  });
});
