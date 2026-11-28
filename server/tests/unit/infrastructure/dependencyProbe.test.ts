import { describe, expect, it } from "vitest";

import { probe } from "../../../src/infrastructure/health/dependencyProbe";

/**
 * A readiness probe answers one question: did the dependency reply, in time?
 *
 * `readyState` and `isReady` answer a different one — is the socket open — and a
 * connection can be open while nothing comes back. These cases pin the
 * difference: a dependency that never answers is down, not ready.
 */

describe("probe", () => {
  it("reports up when the dependency answers", async () => {
    const result = await probe("mongo", async () => "pong", 100);

    expect(result.status).toBe("up");
    expect(result.ms).toBeGreaterThanOrEqual(0);
  });

  it("reports down when the dependency throws", async () => {
    const result = await probe(
      "mongo",
      async () => {
        throw new Error("connection reset");
      },
      100,
    );

    expect(result.status).toBe("down");
    expect(result.detail).toContain("connection reset");
  });

  it("reports down when the dependency never answers", async () => {
    const never = () => new Promise<never>(() => {});

    const result = await probe("redis", never, 20);

    expect(result.status).toBe("down");
    expect(result.detail).toMatch(/timed out/i);
  });

  it("does not wait for a dependency that ignores the deadline", async () => {
    const started = Date.now();
    const slow = () =>
      new Promise((resolve) => setTimeout(() => resolve("late"), 5_000));

    const result = await probe("mongo", slow, 25);

    expect(result.status).toBe("down");
    expect(Date.now() - started).toBeLessThan(1_000);
  });

  it("names the dependency it probed", async () => {
    const result = await probe("redis", async () => true, 100);
    expect(result.name).toBe("redis");
  });

  it("treats a probe that resolves falsy as up — only a throw or a timeout is down", async () => {
    const result = await probe("redis", async () => false, 100);
    expect(result.status).toBe("up");
  });
});
