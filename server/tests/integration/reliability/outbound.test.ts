import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The outbound policy, proven at the layer that calls out.
 *
 * `outboundFetch` has unit tests for its timing. What those cannot show is that
 * the *provider* reaches it: that a cancelled request stops the call, and that an
 * open circuit is consulted before the first attempt rather than after it. Both
 * are wiring, and wiring is what breaks.
 *
 * The retry *timing* is not asserted here — the real policy waits 300ms between
 * attempts, and a test that sleeps is a test that gets skipped.
 */

vi.hoisted(() => {
  process.env["MONGODB_URI"] = "mongodb://127.0.0.1:27017/kanban-test";
  process.env["REDIS_URL"] = "redis://127.0.0.1:6379";
  process.env["JWT_SECRET"] = "test-secret-that-is-long-enough-01";
  process.env["JWT_REFRESH_SECRET"] = "test-refresh-that-is-long-enough";
  process.env["NODE_ENV"] = "test";
  process.env["GITHUB_CLIENT_ID"] = "client-id";
  process.env["GITHUB_CLIENT_SECRET"] = "client-secret";
  process.env["GITHUB_REDIRECT_URI"] = "https://example.test/callback";
  return true;
});

import { GithubProvider } from "../../../src/infrastructure/auth/providers/github/GithubProvider";
import {
  breakerFor,
  resetBreakers,
} from "../../../src/infrastructure/http/circuitBreaker";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("the GitHub provider under fault", () => {
  beforeEach(() => {
    resetBreakers();
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    resetBreakers();
  });

  it("exchanges a code when the endpoint answers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { access_token: "token-1" }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await new GithubProvider().exchangeCode({ code: "abc" });

    expect(result.accessToken).toBe("token-1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not retry a 4xx, and surfaces the provider's error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(400, { error: "bad_verification_code" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(new GithubProvider().exchangeCode({ code: "expired" })).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("never calls out when the request was already cancelled", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { access_token: "token-1" }));
    vi.stubGlobal("fetch", fetchMock);

    const controller = new AbortController();
    controller.abort(new Error("client went away"));

    await expect(
      new GithubProvider().exchangeCode({ code: "abc", signal: controller.signal }),
    ).rejects.toThrow("client went away");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails fast when the circuit for the token endpoint is open", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { access_token: "token-1" }));
    vi.stubGlobal("fetch", fetchMock);

    breakerFor("https://github.com", { threshold: 1 }).recordFailure();

    /* The provider wraps every failure in its own error, so the breaker's
       fail-fast arrives as "the exchange failed" — the assertion that matters is
       that nothing was sent. */
    await expect(new GithubProvider().exchangeCode({ code: "abc" })).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("opens the token endpoint's circuit after repeated failures, and not the API host's", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    vi.stubGlobal("fetch", fetchMock);

    const provider = new GithubProvider();
    const breaker = breakerFor("https://github.com", { threshold: 2 });

    /* One exchange is three attempts, and a failed attempt is one failure. */
    await expect(provider.exchangeCode({ code: "a" })).rejects.toThrow();
    await expect(provider.exchangeCode({ code: "b" })).rejects.toThrow();

    expect(breaker.current).toBe("open");
    expect(breakerFor("https://api.github.com").current).toBe("closed");
  });
});
