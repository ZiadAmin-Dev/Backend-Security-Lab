// SOLUTION 1 — complete corrected code for Exercise 1.
export class AppError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly publicDetail?: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export interface Problem {
  type: string;
  title: string;
  status: number;
  detail: string;
  correlationId: string;
}

export interface Translated {
  status: number;
  body: Problem;
  log: Record<string, unknown>;
}

// Redact credential-shaped assignments in the internal log too.
function redact(text: string): string {
  return text.replace(
    /(api[_-]?key|token|password)\s*=\s*\S+/gi,
    "$1=[REDACTED]"
  );
}

export function toProblem(error: unknown, correlationId: string): Translated {
  if (error instanceof AppError && error.status >= 400 && error.status < 500) {
    return {
      status: error.status,
      body: {
        type: "about:blank",
        title: "Request error",
        status: error.status,
        // Use the detail we authored, not arbitrary exception text.
        detail: error.publicDetail ?? "The request could not be processed.",
        correlationId,
      },
      log: { correlationId, kind: "client", message: error.message },
    };
  }

  const raw = error instanceof Error
    ? `${error.message}\n${error.stack ?? ""}`
    : String(error);

  return {
    status: 500,
    body: {
      type: "about:blank",
      title: "Internal Server Error",
      status: 500,
      detail: "An unexpected error occurred. Quote the correlation ID.",
      correlationId,
    },
    log: { correlationId, kind: "unexpected", detail: redact(raw) },
  };
}
