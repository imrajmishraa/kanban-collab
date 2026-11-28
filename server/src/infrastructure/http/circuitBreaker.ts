/**
 * A breaker per dependency, so an outage costs one failure per cooldown instead
 * of one per request.
 *
 * Retries make an outage worse before they make it better: a dependency that is
 * down is asked again on every request, and each request asks three times. The
 * breaker is the thing that stops asking.
 *
 *   closed ──(threshold consecutive failures)──▶ open
 *     ▲                                            │
 *     │                                    (cooldown elapsed)
 *     │                                            ▼
 *     └────────(probe succeeds)────────────── half-open ──(probe fails)──▶ open
 *
 * Pure and clock-injected: no timers, no I/O, so every transition is a unit test.
 */

export type BreakerState = "closed" | "open" | "half-open";

export interface BreakerOptions {
  /** Consecutive failures that open the circuit. */
  threshold?: number;
  /** How long the circuit stays open before one probe is allowed. */
  cooldownMs?: number;
  /** Injected so a test can move time without sleeping. */
  now?: () => number;
}

const DEFAULTS = { threshold: 5, cooldownMs: 30_000 } as const;

export class CircuitBreaker {
  private failures = 0;
  private openedAt = 0;
  private state: BreakerState = "closed";

  private readonly threshold: number;
  private readonly cooldownMs: number;
  private readonly now: () => number;

  constructor(options: BreakerOptions = {}) {
    this.threshold = options.threshold ?? DEFAULTS.threshold;
    this.cooldownMs = options.cooldownMs ?? DEFAULTS.cooldownMs;
    this.now = options.now ?? Date.now;
  }

  /** The state as of right now — an open circuit past its cooldown is half-open. */
  get current(): BreakerState {
    if (
      this.state === "open" &&
      this.now() - this.openedAt >= this.cooldownMs
    ) {
      return "half-open";
    }
    return this.state;
  }

  /**
   * May this attempt run? In half-open exactly one probe is let through; a
   * second caller in the same window is refused rather than queued.
   */
  allow(): boolean {
    const state = this.current;
    if (state === "closed") return true;
    if (state === "half-open" && !this.probeInFlight) {
      this.probeInFlight = true;
      return true;
    }
    return false;
  }

  recordSuccess(): void {
    this.failures = 0;
    this.probeInFlight = false;
    this.state = "closed";
  }

  recordFailure(): void {
    this.probeInFlight = false;

    /* A failed probe re-opens immediately: the dependency just proved it is
       still down, and waiting for another `threshold` failures would undo the
       point of the probe. */
    if (this.current === "half-open") {
      this.state = "open";
      this.openedAt = this.now();
      return;
    }

    this.failures += 1;
    if (this.failures >= this.threshold) {
      this.state = "open";
      this.openedAt = this.now();
    }
  }

  private probeInFlight = false;
}

const breakers = new Map<string, CircuitBreaker>();

/**
 * One breaker per dependency, keyed by origin — `https://github.com` and
 * `https://oauth2.googleapis.com` fail independently.
 */
export function breakerFor(
  key: string,
  options: BreakerOptions = {},
): CircuitBreaker {
  const existing = breakers.get(key);
  if (existing) return existing;

  const created = new CircuitBreaker(options);
  breakers.set(key, created);
  return created;
}

/** Test seam: forget every breaker, so one test's outage is not another's. */
export function resetBreakers(): void {
  breakers.clear();
}
