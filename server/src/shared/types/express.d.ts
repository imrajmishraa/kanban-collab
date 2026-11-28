declare global {
  namespace Express {
    interface Request {
      id: string;
      /** Aborted when the client goes away before the response is finished. */
      abortSignal?: AbortSignal;
      user?: {
        userId: string;
        email: string;
        fullName: string;
      };
      validated?: {
        body?: unknown;
        params?: unknown;
        query?: unknown;
      };
    }
  }
}

export {};
