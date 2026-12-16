// SECURE — teaching example. Translation happens at the boundary.
export class DomainError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "DomainError";
  }
}

export interface PublicProblem {
  title: string;
  status: number;
  detail: string;
  correlationId: string;
}

export interface TranslatedError {
  status: number;
  body: PublicProblem;
  internal: Record<string, unknown>;
}

export function translate(error: unknown, correlationId: string): TranslatedError {
  if (error instanceof DomainError) {
    // Your own domain message is safe; text from an exception is not.
    return {
      status: error.status,
      body: {
        title: "Bad Request",
        status: error.status,
        detail: error.message,
        correlationId,
      },
      internal: { correlationId, kind: "domain", message: error.message },
    };
  }

  return {
    status: 500,
    body: {
      title: "Internal Server Error",
      status: 500,
      detail: "An unexpected error occurred. Quote the correlation ID.",
      correlationId,
    },
    // Detail stays on our side. Send this to structured logs, not the client.
    internal: {
      correlationId,
      kind: "unexpected",
      message: String(error),
      stack: error instanceof Error ? error.stack : undefined,
    },
  };
}
