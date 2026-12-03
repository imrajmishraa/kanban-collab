import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Readiness and liveness over HTTP, with the probes injected.
 *
 * The probes are unit-tested against fakes. What this covers is the part a fake
 * cannot: the status code, the shape of the body, and the rule that liveness must
 * not depend on a dependency — a DB outage should stop traffic, not restart the
 * process.
 *
 * This file is the reason `tests/integration` runs with `isolate: true`: it
 * imports the real app and mocks a module the unit suite also mocks, and a shared
 * module registry would let whichever file ran first decide what the other sees.
 */

vi.hoisted(() => {
  process.env["MONGODB_URI"] = "mongodb://127.0.0.1:27017/kanban-test";
  process.env["REDIS_URL"] = "redis://127.0.0.1:6379";
  process.env["JWT_SECRET"] = "test-secret-that-is-long-enough-01";
  process.env["JWT_REFRESH_SECRET"] = "test-refresh-that-is-long-enough";
  process.env["NODE_ENV"] = "test";
  return true;
});

const probes = vi.hoisted(() => ({
  mongo: { status: "up" as "up" | "down", ms: 1 },
  redis: { status: "up" as "up" | "down", ms: 1 },
}));

vi.mock("../../../src/infrastructure/health/dependencyChecks", () => ({
  probeMongo: vi.fn(async () => ({ name: "mongo", ...probes.mongo })),
  probeRedis: vi.fn(async () => ({ name: "redis", ...probes.redis })),
}));

const { app } = await import("../../../src/interfaces/http/app");

describe("/readyz", () => {
  beforeEach(() => {
    probes.mongo = { status: "up", ms: 2 };
    probes.redis = { status: "up", ms: 3 };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("answers 200 with both dependencies up", async () => {
    const res = await request(app).get("/readyz");

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("UP");
    expect(res.body.data.checks.mongo.status).toBe("up");
    expect(res.body.data.checks.redis.status).toBe("up");
  });

  it("answers 503 — not 500 — when Mongo cannot answer, and says why", async () => {
    probes.mongo = { status: "down", ms: 1_000 };

    const res = await request(app).get("/readyz");

    expect(res.status).toBe(503);
    expect(res.body.data.status).toBe("DOWN");
    expect(res.body.data.checks.mongo.status).toBe("down");
    expect(res.body.data.checks.mongo.ms).toBe(1_000);
  });

  it("answers 503 when Redis cannot answer", async () => {
    probes.redis = { status: "down", ms: 1_000 };

    const res = await request(app).get("/readyz");

    expect(res.status).toBe(503);
    expect(res.body.data.checks.redis.status).toBe("down");
  });

  it("reports how long each probe took, so a slow dependency is visible", async () => {
    probes.mongo = { status: "up", ms: 12 };
    probes.redis = { status: "up", ms: 4 };

    const res = await request(app).get("/readyz");

    expect(res.body.data.checks.mongo.ms).toBe(12);
    expect(res.body.data.checks.redis.ms).toBe(4);
  });
});

describe("/healthz", () => {
  it("stays 200 while every dependency is down — liveness is not readiness", async () => {
    probes.mongo = { status: "down", ms: 1_000 };
    probes.redis = { status: "down", ms: 1_000 };

    const res = await request(app).get("/healthz");

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("UP");
  });
});
