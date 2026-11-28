import { setTimeout as sleep } from "node:timers/promises";

import { breakerFor, type CircuitBreaker } from "./circuitBreaker";

/**
 * The one way this server calls out.
 *
 * Every outbound call has a deadline, because a socket that never answers holds
 * a request until the platform gives up — on a serverless host that is the whole
 * invocation budget. A 5xx or a dropped connection is retried a bounded number
 * of times; a 4xx is not, because asking again cannot change the answer.
 *
 * The caller's own cancellation is honoured: pass `signal` and an abandoned
 * request stops costing the server the rest of the timeout.
 */

/** One attempt's budget. Eight seconds is longer than any provider needs and
 *  shorter than a request that a person is still waiting on. */
export const OUTBOUND_TIMEOUT_MS = 8_000;

export interface OutboundPolicy {
  /** Budget for one attempt, not for the whole retry sequence. */
  timeoutMs?: number;
  /** Attempts after the first. `0` means one try. */
  retries?: number;
  /** Base for the exponential backoff; jitter is added on top. */
  backoffMs?: number;
  /** The caller's cancellation — a request's signal, a shutdown, a test. */
  signal?: AbortSignal;
  /**
   * The breaker to consult, or `false` to call out without one. Defaults to the
   * breaker for this URL's origin, so two providers fail independently.
   */
  breaker?: CircuitBreaker | false;
}

/** Thrown instead of calling out while a dependency's circuit is open. */
export class CircuitOpenError extends Error {
  /** The dependency whose circuit is open. */
  readonly origin: string;

  constructor(origin: string) {
    super(`Circuit open for ${origin} — not calling out.`);
    this.name = "CircuitOpenError";
    this.origin = origin;
  }
}

function originOf(url: string | URL): string {
  try {
    return new URL(String(url)).origin;
  } catch {
    return String(url);
  }
}

const DEFAULTS = {
  timeoutMs: OUTBOUND_TIMEOUT_MS,
  retries: 2,
  backoffMs: 300,
} as const;

/** 429 and 5xx are worth another attempt; every other 4xx is final. */
function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

/**
 * `fetch` with a per-attempt deadline, bounded retries and the caller's signal.
 *
 * Rejects with the last error once the attempts are spent, or immediately when
 * the caller aborts — an aborted request is not a transient failure.
 */
export async function outboundFetch(
  url: string | URL,
  init: RequestInit = {},
  policy: OutboundPolicy = {},
): Promise<Response> {
  const timeoutMs = policy.timeoutMs ?? DEFAULTS.timeoutMs;
  const retries = policy.retries ?? DEFAULTS.retries;
  const backoffMs = policy.backoffMs ?? DEFAULTS.backoffMs;
  /* The caller's cancellation may arrive either way — `init.signal` is the
     fetch-native shape, `policy.signal` is this helper's — and both mean "stop". */
  const { signal: initSignal, ...rest } = init;
  const callerSignal = policy.signal ?? initSignal;
  const origin = originOf(url);
  const breaker =
    policy.breaker === false ? null : (policy.breaker ?? breakerFor(origin));

  let lastError: unknown;

  /* An open circuit is the answer, not a reason to try: the dependency was down
     a moment ago, and asking again is what turns an outage into a queue. */
  if (breaker && !breaker.allow()) throw new CircuitOpenError(origin);

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (callerSignal?.aborted)
      throw callerSignal.reason ?? new Error("aborted");

    /* The deadline is per attempt: a retry gets its own eight seconds, which is
       what makes "two retries" mean two more chances rather than one long wait. */
    const attemptSignal = callerSignal
      ? AbortSignal.any([callerSignal, AbortSignal.timeout(timeoutMs)])
      : AbortSignal.timeout(timeoutMs);

    try {
      const response = await fetch(url, { ...rest, signal: attemptSignal });

      if (!isRetryableStatus(response.status)) {
        breaker?.recordSuccess();
        return response;
      }

      if (attempt === retries) {
        breaker?.recordFailure();
        return response;
      }
    } catch (error) {
      lastError = error;
      if (callerSignal?.aborted) throw error;
      if (attempt === retries) {
        breaker?.recordFailure();
        break;
      }
    }

    /* Exponential, with jitter so a fleet retrying one outage does not arrive
       in lockstep. `backoffMs: 0` — what the tests pass — skips both. */
    if (backoffMs > 0) {
      await sleep(backoffMs * 2 ** attempt + Math.random() * backoffMs);
    }
  }

  throw lastError ?? new Error("outbound request failed");
}
