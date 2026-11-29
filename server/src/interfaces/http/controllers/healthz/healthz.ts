// server/src/interfaces/http/controllers/health/healthz.ts
import mongoose from "mongoose";

import { asyncHandler } from "../../../../shared/utils/asyncHandler";
import { ApiResponse } from "../../../../shared/utils/ApiResponse";
import { getCacheClient } from "../../../../infrastructure/cache/cacheClient";
import {
  probeMongo,
  probeRedis,
} from "../../../../infrastructure/health/dependencyChecks";
import { httpLogger } from "../../../../infrastructure/logging/childLogger";
import { ENV } from "../../../../config/env";

// LIVENESS — "is this process alive?"

/**
 * GET /healthz
 *
 * Kubernetes / load balancer liveness probe.
 * Returns 200 as long as the process is running. Does NOT check dependencies —
 * a failed DB connection should NOT cause the orchestrator to restart the pod,
 * or you'd get crash-loops during a DB outage.
 *
 * For dependency checks, use `/readyz`.
 */
export const healthz = asyncHandler(async (_req, res) => {
  httpLogger.debug("Liveness probe.");

  return res.status(200).json(
    new ApiResponse(200, "Health check passed.", {
      status: "UP",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      env: ENV.NODE_ENV,
    }),
  );
});

// READINESS — "can this process serve traffic?"

/**
 * GET /readyz
 *
 * Readiness probe — checks that every dependency this process needs is
 * actually reachable. If any dependency is down, the orchestrator should
 * route traffic elsewhere (but NOT restart this pod).
 *
 * Returns 200 when everything is healthy, 503 when any dependency fails.
 */
// READINESS — "can this process serve traffic?"

/**
 * GET /readyz
 *
 * Readiness probe — checks that every dependency this process needs is
 * actually reachable. If any dependency is down, the orchestrator should
 * route traffic elsewhere (but NOT restart this pod).
 *
 * Returns 200 when everything is healthy, 503 when any dependency fails.
 */
export const readyz = asyncHandler(async (_req, res) => {
  /* Each check is a round-trip with its own deadline, not a flag: `readyState`
     and `isReady` say the socket is open, and a socket can be open while the
     server behind it answers nothing. */
  const mongo = await probeMongo(mongoose.connection);
  const redis = await probeRedis(getCacheClient);

  const checks: Record<
    string,
    { status: "up" | "down"; detail?: string; ms: number }
  > = {
    [mongo.name]: {
      status: mongo.status,
      ms: mongo.ms,
      ...(mongo.detail ? { detail: mongo.detail } : {}),
    },
    [redis.name]: {
      status: redis.status,
      ms: redis.ms,
      ...(redis.detail ? { detail: redis.detail } : {}),
    },
  };

  const allUp = Object.values(checks).every((c) => c.status === "up");
  const statusCode = allUp ? 200 : 503;

  if (!allUp) {
    httpLogger.warn({ checks }, "Readiness probe failed.");
  }

  /* Not `ApiResponse`: it refuses a status of 400 or above, and a readiness
     failure *is* a 503. Built by hand with the same keys, so a consumer reads
     the same envelope either way — the only difference is the status code, which
     is the whole point of the endpoint. */
  return res.status(statusCode).json({
    statusCode,
    success: allUp,
    message: allUp ? "Ready." : "Not ready.",
    data: {
      status: allUp ? "UP" : "DOWN",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      env: ENV.NODE_ENV,
      checks,
    },
  });
});
