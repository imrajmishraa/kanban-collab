import type { Connection } from "mongoose";
import { describe, expect, it } from "vitest";

import type { CacheClient } from "../../../src/infrastructure/cache/cacheClient";
import {
  probeMongo,
  probeRedis,
} from "../../../src/infrastructure/health/dependencyChecks";

/**
 * Readiness, as "did it answer" rather than "is the socket open".
 *
 * The bug these close: `readyz` read `mongoose.connection.readyState` and
 * `cache.isReady`, so a connection that was open and answering nothing reported
 * ready — the one state a readiness probe exists to catch.
 */

function mongo(ping: () => Promise<unknown>, readyState = 1): Connection {
  return {
    readyState,
    db: { admin: () => ({ ping }) },
  } as unknown as Connection;
}

function cache(ping: () => Promise<boolean>): () => Promise<CacheClient> {
  return async () => ({ ping }) as unknown as CacheClient;
}

describe("probeMongo", () => {
  it("is up when the ping answers", async () => {
    const result = await probeMongo(mongo(async () => ({ ok: 1 })));
    expect(result).toMatchObject({ name: "mongo", status: "up" });
  });

  it("is down when the ping never answers, even though the socket is open", async () => {
    const result = await probeMongo(mongo(() => new Promise(() => {})));
    expect(result.status).toBe("down");
    expect(result.detail).toMatch(/timed out/i);
  });

  it("is down when there is no connection at all", async () => {
    const result = await probeMongo({
      readyState: 0,
      db: undefined,
    } as unknown as Connection);
    expect(result.status).toBe("down");
    expect(result.detail).toContain("readyState=0");
  });

  it("is down when the ping throws", async () => {
    const result = await probeMongo(
      mongo(async () => {
        throw new Error("topology closed");
      }),
    );
    expect(result.status).toBe("down");
    expect(result.detail).toContain("topology closed");
  });
});

describe("probeRedis", () => {
  it("is up when the server answers PONG", async () => {
    const result = await probeRedis(cache(async () => true));
    expect(result).toMatchObject({ name: "redis", status: "up" });
  });

  it("is down when the client reports no PONG", async () => {
    const result = await probeRedis(cache(async () => false));
    expect(result.status).toBe("down");
    expect(result.detail).toContain("no PONG");
  });

  it("is down when the client cannot be obtained", async () => {
    const result = await probeRedis(async () => {
      throw new Error("client unavailable");
    });
    expect(result.status).toBe("down");
    expect(result.detail).toContain("client unavailable");
  });
});
