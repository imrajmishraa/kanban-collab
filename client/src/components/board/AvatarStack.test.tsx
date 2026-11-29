// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * `matchMedia` has to exist before `framer-motion` is evaluated, and `beforeAll`
 * runs after that — so the stub is hoisted above the imports. `useReducedMotion`
 * is the only reader, and jsdom does not implement it.
 */
vi.hoisted(() => {
  const media = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
  const scope = globalThis as unknown as { window?: { matchMedia?: unknown } };
  if (scope.window && !scope.window.matchMedia) scope.window.matchMedia = media;
});

import { AvatarStack } from "./AvatarStack";

afterEach(cleanup);

/** `Avatar` resolves names through `useActiveWorkspaceMembers`, so every render
 *  needs a query client. No network is reached: the query stays in its initial
 *  state and the avatar falls back to the props it was given. */
function renderStack(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

/**
 * The rule this protects: `docs/component-creation.md` §3 — a row of avatars
 * shows the first `max` members and counts the rest. The hover lift is an
 * affordance on top of that; if it ever changed which avatars render, the count
 * would stop matching the row.
 */
describe("AvatarStack", () => {
  it("renders nothing when there are no ids", () => {
    const { container } = renderStack(<AvatarStack ids={[]} />);

    expect(container.firstChild).toBeNull();
  });

  it("shows at most `max` avatars and counts the rest", () => {
    renderStack(<AvatarStack ids={["a", "b", "c", "d", "e"]} max={3} />);

    expect(screen.getByText("+2")).toBeTruthy();
  });

  it("keeps the row overlapped, so five members do not take five widths", () => {
    const { container } = renderStack(<AvatarStack ids={["a", "b", "c"]} />);

    const row = container.firstElementChild!;
    const items = [...row.children] as HTMLElement[];

    expect(items).toHaveLength(3);
    expect(items[1].style.marginLeft).toBe("-6px");
  });
});
