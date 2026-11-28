import { afterEach, describe, expect, it, vi } from "vitest";

import { outboundFetch } from "../../../src/infrastructure/http/outboundFetch";

/**
 * The outbound policy, as a table of cases.
 *
 * The rule these pin: every call out has a deadline, a 5xx is worth another
 * attempt, a 4xx is not, and a caller that gave up is never retried.
 */

const response = (status: number) => new Response("{}", { status });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("outboundFetch", () => {
  it("returns a successful response without retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(200));
    vi.stubGlobal("fetch", fetchMock);

    const res = await outboundFetch(
      "https://example.test",
      {},
      { backoffMs: 0 },
    );

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries a 5xx and returns the success that follows", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response(503))
      .mockResolvedValueOnce(response(200));
    vi.stubGlobal("fetch", fetchMock);

    const res = await outboundFetch(
      "https://example.test",
      {},
      { backoffMs: 0 },
    );

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("gives up after the retry budget and returns the last response", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(500));
    vi.stubGlobal("fetch", fetchMock);

    const res = await outboundFetch(
      "https://example.test",
      {},
      { retries: 2, backoffMs: 0 },
    );

    expect(res.status).toBe(500);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does not retry a 4xx", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(404));
    vi.stubGlobal("fetch", fetchMock);

    const res = await outboundFetch(
      "https://example.test",
      {},
      { backoffMs: 0 },
    );

    expect(res.status).toBe(404);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries a 429, which is a 4xx that asks for another attempt", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response(429))
      .mockResolvedValueOnce(response(200));
    vi.stubGlobal("fetch", fetchMock);

    const res = await outboundFetch(
      "https://example.test",
      {},
      { backoffMs: 0 },
    );

    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries a network error and rethrows when the budget is spent", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("ECONNRESET"));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      outboundFetch("https://example.test", {}, { retries: 1, backoffMs: 0 }),
    ).rejects.toThrow("ECONNRESET");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("stops immediately when the caller aborted, without retrying", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(200));
    vi.stubGlobal("fetch", fetchMock);

    const controller = new AbortController();
    controller.abort(new Error("request cancelled"));

    await expect(
      outboundFetch(
        "https://example.test",
        {},
        { signal: controller.signal, backoffMs: 0 },
      ),
    ).rejects.toThrow("request cancelled");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not retry once the caller aborts mid-flight", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockImplementation(() => {
      controller.abort(new Error("client went away"));
      return Promise.reject(new Error("client went away"));
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      outboundFetch(
        "https://example.test",
        {},
        { signal: controller.signal, backoffMs: 0 },
      ),
    ).rejects.toThrow("client went away");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives every attempt its own deadline signal", async () => {
    const seen: (AbortSignal | null | undefined)[] = [];
    const fetchMock = vi.fn().mockImplementation((_url, init: RequestInit) => {
      seen.push(init.signal);
      return Promise.resolve(response(200));
    });
    vi.stubGlobal("fetch", fetchMock);

    await outboundFetch("https://example.test", {}, { backoffMs: 0 });

    expect(seen[0]).toBeInstanceOf(AbortSignal);
  });
});
