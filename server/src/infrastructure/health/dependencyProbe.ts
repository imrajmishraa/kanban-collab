/**
 * One question per dependency, asked with a deadline: did it answer?
 *
 * `mongoose.connection.readyState` and node-redis's `isReady` answer a
 * different question — is the socket open — and a socket can be open while
 * nothing comes back: a hung server, a black-holed route, a stuck replica. A
 * readiness probe built on those flags reports "ready" for a dependency that
 * cannot answer, which is the one thing a readiness probe exists to catch.
 *
 * So each check is a round-trip, bounded by a short timeout of its own. The
 * probe never throws: a dependency that is down is a result, not an error.
 */

export interface ProbeResult {
  /** The dependency's name, as the readiness response reports it. */
  name: string;
  status: "up" | "down";
  /** Why it is down — the error's message, or the timeout. Absent when up. */
  detail?: string;
  /** How long the round-trip took, in milliseconds. */
  ms: number;
}

/** Short by design: a probe that takes a second has already answered "slow". */
export const PROBE_TIMEOUT_MS = 1_000;

function describe(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/**
 * Run `check` with a deadline and turn the outcome into a result.
 *
 * The timer is cleared on every path, so a healthy dependency does not leave a
 * pending timer behind holding the process open.
 */
export async function probe(
  name: string,
  check: () => Promise<unknown>,
  timeoutMs: number = PROBE_TIMEOUT_MS,
): Promise<ProbeResult> {
  const started = Date.now();
  let timer: NodeJS.Timeout | undefined;

  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error(`${name} probe timed out after ${timeoutMs}ms`)),
      timeoutMs,
    );
    timer.unref?.();
  });

  try {
    await Promise.race([check(), deadline]);
    return { name, status: "up", ms: Date.now() - started };
  } catch (error) {
    return {
      name,
      status: "down",
      detail: describe(error),
      ms: Date.now() - started,
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
