# Reliability audit

What this server already does when a dependency fails, what it does not, and the
order to close the difference.

This is **B0** of the reliability plan: no code changes. Every claim carries the
label it earns — **Read** (from the file named) or **Assumed** (not verified
here). Nothing in this page was tested against a running stack; the unit and
integration suites were not run for it.

## The inventory

| Dependency | Where it is opened | What happens today when it fails |
|---|---|---|
| MongoDB | `infrastructure/db/mongoose/dbConnect.ts` | Pool 5–50, `serverSelectionTimeoutMS` from `ENV`, socket 60s, connect 30s (lines 55–59). Reconnect is mongoose's own; the four lifecycle events are logged once. Boot awaits it, so a failed connect stops the boot. |
| Redis | `infrastructure/cache/cacheClient.ts` | `connectTimeout: 2000` and a `reconnectStrategy` (lines 179–184). Every command goes through `safeCall`, which turns a throw into `null` — a cache miss. With no URL it is a `NoopCacheClient`, so the app runs without Redis. |
| Outbound HTTP (OAuth) | `infrastructure/auth/providers/{github,google}/*Provider.ts` | Each of the four call sites inlines `AbortSignal.timeout(8_000)`, with `PROVIDER_TIMEOUT_MS` declared three times. **No retries anywhere**: a 503 is a failed sign-in. `auth/providers/fetchWithRetry.ts` implements timeout + retry, and **nothing imports it** — it has been unreachable since it landed. **Read** |
| Outbound HTTP (everything else) | `interfaces/websockets/**`, `jobs/**` | No shared timeout or retry. **Read** — no `fetch(` outside `fetchWithRetry` carries a signal. |
| Email | `infrastructure/email/emailTransport.ts` | No timeout, no retry visible. A slow SMTP host holds the caller. **Read** |
| HTTP server | `main.ts` | `closeAllConnections()` on shutdown, so `close()` completes. No `server.headersTimeout` / `requestTimeout` tuning. **Read** |
| WebSocket | `interfaces/websockets/server/server.ts` | Heartbeat with ping/pong, `connectionRegistry`, idle cleanup, ordered shutdown. **Read** |
| Background jobs | `infrastructure/scheduler/cron.ts` | Started after `listen`, stopped first on shutdown. Per-job failure handling not read. **Assumed** |

## What already works

These are the parts the plan's phases 3–7 would otherwise propose rebuilding.

1. **Ordered shutdown with a ceiling.** `main.ts` stops cron → closes the socket →
   closes HTTP (force-closing keep-alive) → Redis → Mongo, with a 15s
   `forceExitTimer` that is `unref()`d and exits 1 on timeout.
2. **Liveness and readiness are separate.** `healthz.ts` — `/healthz` never
   touches a dependency (so a DB outage does not crash-loop the pod) and
   `/readyz` checks `mongoose.connection.readyState` and `isCacheHealthy()`,
   answering 503 when either is down.
3. **Redis fails open, by construction.** `safeCall` → `null` → cache miss. The
   `NoopCacheClient` means a deployment with no Redis still serves.
4. **Mongo timeouts are configuration, not literals.** Pool sizes and
   `serverSelectionTimeoutMS` come from `ENV` (`config/env.ts`, zod-validated at
   boot), so they can be tuned per environment without a code change.
5. **One request id, end to end.** `app.ts` accepts an inbound `x-request-id` or
   mints a UUID, echoes it, and `errorReporter` carries it into the report. pino
   redaction covers cookies, bodies and auth headers.

## The five gaps

**1. The outbound policy is written down twice and applied nowhere.**
`fetchWithRetry` implements timeout and retry and **no file imports it**; the
providers inline their own `AbortSignal.timeout(8_000)` at four call sites and
never retry; the email transport has neither. A dead helper is worse than a
missing one — it reads as "this is handled". *Smallest fix:* one helper in
`infrastructure/http/` that the providers actually call, and delete the
unreachable one.

**2. No circuit breaker.** A dependency that is down is asked again on every
request. With retries on top, an outage turns into N×3 attempts per second.
*Smallest fix:* one breaker around the shared helper, with a half-open probe.

**3. No deadline propagation.** Nothing threads an `AbortSignal` from the
incoming request into the dependency call, so a client that disconnects still
costs the server the full timeout. *Smallest fix:* pass `req.signal` (or a
request-scoped abort controller) into the helper.

**4. Rate limiting is per instance.** `express-rate-limit` is in-memory
(`app.ts`), so N instances allow N× the limit. The cache is not used for it,
which is the right call while Redis is fail-open — but it means the limit is a
per-process limit, and that should be written down. *Smallest fix:* decide
whether that is acceptable, then either document it or move the counter to Redis
with an explicit fail-open rule.

**5. The readiness probe checks reachability, not usability.** `readyz` asks
whether Mongo is connected and the cache is healthy; it does not run a trivial
command (a `ping`), so a connection that is up but wedged still reads as ready.
*Smallest fix:* one round-trip per dependency behind a short timeout.

## Failure matrix — what happens today

| Failure | Today | Evidence |
|---|---|---|
| Mongo unreachable at boot | boot rejects, process exits non-zero | **Read** — `main.ts` awaits `connectDB()` |
| Mongo drops at runtime | mongoose reconnects; `/readyz` reports 503 | **Read** |
| Redis down at boot | `NoopCacheClient`; the app serves | **Read** |
| Redis drops at runtime | commands throw → `safeCall` → cache miss | **Read** |
| OAuth provider slow | abandoned at 8s, **not retried** | **Read** |
| Any other outbound host slow | waits for the platform | **Read** — no signal |
| Client disconnects mid-request | the work continues to completion | **Assumed** — no abort wiring found |
| `SIGTERM` | ordered close, 15s ceiling, exit 1 on overrun | **Read** |
| WebSocket peer dies silently | heartbeat terminates it | **Read** |

## Order to fix

| Phase | Change | Why here |
|---|---|---|
| B1 | the shared outbound helper, moved and adopted | every other gap measures against it |
| B2 | a breaker around that helper | needs the helper to exist |
| B3 | request-scoped abort, threaded through | needs the helper's signature |
| B4 | readiness round-trips | independent; do it whenever |
| B5 | the rate-limit decision | a product call, not an engineering one |
| B6 | fault-injection tests | proves B1–B4 |
| B7 | the readiness page in `docs/deployment.md` | last, because it describes the result |

B1 and B3 are one change in practice: adding `signal` to the helper after the
fact means touching every caller twice.

## Not covered

The background jobs' per-run error handling, the serverless entry
(`serverless/handler.ts`) against the long-running one, and anything under
`server/tests/`. The plan's phase 8 is where those get exercised.
