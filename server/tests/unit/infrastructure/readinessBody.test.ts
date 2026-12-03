import { describe, expect, it } from "vitest";

import { buildReadinessBody } from "../../../src/infrastructure/health/readinessBody";

/**
 * The readiness decision, without a server.
 *
 * The bug this pins: the 503 path used `ApiResponse`, which throws for any status
 * at or above 400 — so the endpoint answered 500 with an error envelope and threw
 * away the checks it had just computed.
 */

const up = { status: "up" as const, ms: 2 };
const down = { status: "down" as const, ms: 1_000, detail: "probe timed out" };

const context = { env: "test", now: 1_700_000_000_000, uptimeSeconds: 42 };

describe("buildReadinessBody", () => {
  it("answers 200 and UP when every dependency is up", () => {
    const body = buildReadinessBody({ mongo: up, redis: up }, context);

    expect(body.statusCode).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("UP");
    expect(body.message).toBe("Ready.");
  });

  it("answers 503 — not 500 — when one dependency is down", () => {
    const body = buildReadinessBody({ mongo: down, redis: up }, context);

    expect(body.statusCode).toBe(503);
    expect(body.success).toBe(false);
    expect(body.data.status).toBe("DOWN");
    expect(body.message).toBe("Not ready.");
  });

  it("keeps the checks it computed, including why a dependency is down", () => {
    const body = buildReadinessBody({ mongo: down, redis: up }, context);

    expect(body.data.checks.mongo).toEqual(down);
    expect(body.data.checks.mongo.detail).toBe("probe timed out");
    expect(body.data.checks.redis).toEqual(up);
  });

  it("is DOWN if any dependency is down, not only the first", () => {
    const body = buildReadinessBody(
      { mongo: up, redis: down, s3: up },
      context,
    );

    expect(body.statusCode).toBe(503);
    expect(body.data.checks.redis.status).toBe("down");
  });

  it("carries the timestamp and uptime it was given, so the body is reproducible", () => {
    const body = buildReadinessBody({ mongo: up }, context);

    expect(body.data.timestamp).toBe(new Date(1_700_000_000_000).toISOString());
    expect(body.data.uptimeSeconds).toBe(42);
    expect(body.data.env).toBe("test");
  });

  it("treats an empty check list as ready — nothing is down", () => {
    const body = buildReadinessBody({}, context);

    expect(body.statusCode).toBe(200);
    expect(body.data.status).toBe("UP");
  });
});
