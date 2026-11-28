import type { NextFunction, Request, Response } from "express";

/**
 * A signal that says "the client is still waiting".
 *
 * Every outbound call already has a deadline. What it did not have was a reason
 * to give up *earlier*: a browser that closed the tab during an OAuth round-trip
 * still cost the server the full timeout on each attempt, because nothing tied
 * the work to the connection that asked for it.
 *
 * `res.on("close")` fires when the response is finished **or** the socket went
 * away, so `res.writableEnded` is what separates the two: a completed response
 * is not a cancellation.
 */
export function requestSignal(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const controller = new AbortController();
  req.abortSignal = controller.signal;

  res.on("close", () => {
    if (!res.writableEnded) controller.abort(new Error("client disconnected"));
  });

  next();
}
