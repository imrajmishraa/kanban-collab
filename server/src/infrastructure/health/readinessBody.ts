/**
 * The readiness response, as a value.
 *
 * `readyz` decides two things: is every dependency up, and what does the body say.
 * Only the second is worth a test that runs without a server, and it is the one
 * that broke — `ApiResponse` refuses a status at or above 400, so building the 503
 * with it threw and the global error handler answered 500 instead.
 *
 * Pure on purpose: no Express, no logger, no `ENV`, so a unit test can import it
 * without the module graph that needs a database URL.
 */

export type DependencyStatus = "up" | "down";

export interface DependencyCheck {
  status: DependencyStatus;
  /** How long the probe took, in milliseconds. */
  ms: number;
  /** Why it is down. Absent when up. */
  detail?: string;
}

export interface ReadinessBody {
  statusCode: 200 | 503;
  success: boolean;
  message: string;
  data: {
    status: "UP" | "DOWN";
    timestamp: string;
    uptimeSeconds: number;
    env: string;
    checks: Record<string, DependencyCheck>;
  };
}

/** 200 only when every check is up; 503 the moment one is not. */
export function buildReadinessBody(
  checks: Record<string, DependencyCheck>,
  context: { env: string; now?: number; uptimeSeconds?: number },
): ReadinessBody {
  const allUp = Object.values(checks).every((check) => check.status === "up");
  const statusCode = allUp ? 200 : 503;

  return {
    statusCode,
    success: allUp,
    message: allUp ? "Ready." : "Not ready.",
    data: {
      status: allUp ? "UP" : "DOWN",
      timestamp: new Date(context.now ?? Date.now()).toISOString(),
      uptimeSeconds: context.uptimeSeconds ?? Math.floor(process.uptime()),
      env: context.env,
      checks,
    },
  };
}
