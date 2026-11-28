import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  breakerFor,
  CircuitBreaker,
  resetBreakers,
} from "../../../src/infrastructure/http/circuitBreaker";
import {
  CircuitOpenError,
  outboundFetch,
} from "../../../src/infrastructure/http/outboundFetch";

/**
 * The breaker, as a state table.
 *
 * The rule it protects: a dependency that is down costs one failure per
 * cooldown, not one failure per request — and a retry loop is what makes that
 * difference expensive.
 */

const response = (status: number) => new Response("{}", { status });

describe("CircuitBreaker", () => {
  it("starts closed and allows the first attempt", () => {
    const breaker = new CircuitBreaker();
    expect(breaker.current).toBe("closed");
    expect(breaker.allow()).toBe(true);
  });

  it("opens only after the threshold of consecutive failures", () => {
    const breaker = new CircuitBreaker({ threshold: 3 });

    breaker.recordFailure();
    breaker.recordFailure();
    expect(breaker.current).toBe("closed");

    breaker.recordFailure();
    expect(breaker.current).toBe("open");
  });

  it("a success resets the count, so failures must be consecutive", () => {
    const breaker = new CircuitBreaker({ threshold: 2 });

    breaker.recordFailure();
    breaker.recordSuccess();
    breaker.recordFailure();

    expect(breaker.current).toBe("closed");
  });

  it("refuses while open", () => {
    const breaker = new CircuitBreaker({ threshold: 1 });
    breaker.recordFailure();

    expect(breaker.allow()).toBe(false);
  });

  it("becomes half-open once the cooldown has passed", () => {
    let clock = 1_000;
    const breaker = new CircuitBreaker({
      threshold: 1,
      cooldownMs: 500,
      now: () => clock,
    });
    breaker.recordFailure();
    expect(breaker.current).toBe("open");

    clock += 500;
    expect(breaker.current).toBe("half-open");
  });

  it("lets exactly one probe through in half-open", () => {
    let clock = 0;
    const breaker = new CircuitBreaker({
      threshold: 1,
      cooldownMs: 100,
      now: () => clock,
    });
    breaker.recordFailure();
    clock += 100;

    expect(breaker.allow()).toBe(true);
    expect(breaker.allow()).toBe(false);
  });

  it("closes when the probe succeeds", () => {
    let clock = 0;
    const breaker = new CircuitBreaker({
      threshold: 1,
      cooldownMs: 100,
      now: () => clock,
    });
    breaker.recordFailure();
    clock += 100;
    breaker.allow();
    breaker.recordSuccess();

    expect(breaker.current).toBe("closed");
  });

  it("re-opens immediately when the probe fails", () => {
    let clock = 0;
    const breaker = new CircuitBreaker({
      threshold: 1,
      cooldownMs: 100,
      now: () => clock,
    });
    breaker.recordFailure();
    clock += 100;
    breaker.allow();
    breaker.recordFailure();

    expect(breaker.current).toBe("open");
  });

  it("keys one breaker per origin", () => {
    resetBreakers();
    expect(breakerFor("https://a.test")).toBe(breakerFor("https://a.test"));
    expect(breakerFor("https://a.test")).not.toBe(breakerFor("https://b.test"));
  });
});

describe("outboundFetch with a breaker", () => {
  beforeEach(() => {
    resetBreakers();
    vi.unstubAllGlobals();
  });

  it("stops calling out once the circuit is open", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(503));
    vi.stubGlobal("fetch", fetchMock);

    const breaker = new CircuitBreaker({ threshold: 1 });

    await outboundFetch(
      "https://a.test",
      {},
      { retries: 0, backoffMs: 0, breaker },
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await expect(
      outboundFetch(
        "https://a.test",
        {},
        { retries: 0, backoffMs: 0, breaker },
      ),
    ).rejects.toBeInstanceOf(CircuitOpenError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not open on a 4xx", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(404));
    vi.stubGlobal("fetch", fetchMock);

    const breaker = new CircuitBreaker({ threshold: 1 });

    await outboundFetch("https://a.test", {}, { backoffMs: 0, breaker });
    expect(breaker.current).toBe("closed");
  });

  it("counts a network failure towards opening", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("ECONNRESET"));
    vi.stubGlobal("fetch", fetchMock);

    const breaker = new CircuitBreaker({ threshold: 1 });

    await expect(
      outboundFetch(
        "https://a.test",
        {},
        { retries: 0, backoffMs: 0, breaker },
      ),
    ).rejects.toThrow("ECONNRESET");
    expect(breaker.current).toBe("open");
  });

  it("calls out again after the cooldown, and closes on success", async () => {
    let clock = 0;
    const breaker = new CircuitBreaker({
      threshold: 1,
      cooldownMs: 100,
      now: () => clock,
    });

    const failing = vi.fn().mockRejectedValue(new Error("down"));
    vi.stubGlobal("fetch", failing);
    await expect(
      outboundFetch(
        "https://a.test",
        {},
        { retries: 0, backoffMs: 0, breaker },
      ),
    ).rejects.toThrow("down");

    clock += 100;
    const working = vi.fn().mockResolvedValue(response(200));
    vi.stubGlobal("fetch", working);

    const res = await outboundFetch(
      "https://a.test",
      {},
      { retries: 0, backoffMs: 0, breaker },
    );

    expect(res.status).toBe(200);
    expect(breaker.current).toBe("closed");
  });
});
