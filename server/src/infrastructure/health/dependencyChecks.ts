import type { Connection } from "mongoose";

import type { CacheClient } from "../cache/cacheClient";
import { probe, type ProbeResult } from "./dependencyProbe";

/**
 * The two dependencies `/readyz` reports on, each as one round-trip.
 *
 * Both take their dependency as an argument rather than reaching for a module
 * singleton, which is what makes them testable with a fake — and what keeps the
 * probe honest: a fake that never answers must read as down.
 */

/** `db.admin().ping()` — the smallest command that proves the server answers. */
export async function probeMongo(connection: Connection): Promise<ProbeResult> {
  return probe("mongo", async () => {
    const db = connection.db;
    if (!db)
      throw new Error(`no connection (readyState=${connection.readyState})`);
    await db.admin().ping();
  });
}

/** A `PING` through the cache client — `isReady` only says the socket is open. */
export async function probeRedis(
  getClient: () => Promise<CacheClient>,
): Promise<ProbeResult> {
  return probe("redis", async () => {
    const cache = await getClient();
    if (!(await cache.ping())) throw new Error("no PONG");
  });
}
