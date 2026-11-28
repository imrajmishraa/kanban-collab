import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";

import { requestSignal } from "../../../src/interfaces/http/middleware/requestSignal.middleware";

/**
 * The request's signal, as two cases.
 *
 * The rule: a response that finished is not a cancellation, and a socket that
 * went away is. Getting that backwards either aborts every successful request or
 * aborts none.
 */

function harness(writableEnded: boolean) {
  const handlers = new Map<string, () => void>();

  const req = {} as Request;
  const res = {
    writableEnded,
    on: (event: string, handler: () => void) => {
      handlers.set(event, handler);
      return res;
    },
  } as unknown as Response;
  const next = vi.fn() as unknown as NextFunction;

  requestSignal(req, res, next);

  return {
    req,
    next,
    close: () => handlers.get("close")?.(),
  };
}

describe("requestSignal", () => {
  it("gives the request a signal and calls next", () => {
    const { req, next } = harness(false);

    expect(req.abortSignal).toBeInstanceOf(AbortSignal);
    expect(req.abortSignal?.aborted).toBe(false);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("aborts when the client goes away before the response finished", () => {
    const { req, close } = harness(false);

    close();

    expect(req.abortSignal?.aborted).toBe(true);
  });

  it("does not abort when the response finished normally", () => {
    const { req, close } = harness(true);

    close();

    expect(req.abortSignal?.aborted).toBe(false);
  });
});
