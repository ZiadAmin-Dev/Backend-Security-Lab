// VULNERABLE — teaching example only.
// The caught object is treated as a response body. It was never meant to be one.
export class DatabaseFailure extends Error {
  constructor(
    message: string,
    readonly sql: string,
    readonly dummySecret: string
  ) {
    super(message);
    this.name = "DatabaseFailure";
  }
}

export function handle(action: () => unknown): { status: number; body: Record<string, unknown> } {
  try {
    return { status: 200, body: { value: action() } };
  } catch (error) {
    const err = error as DatabaseFailure;
    // Stack, SQL text and credentials all leave the process here.
    return {
      status: 500,
      body: {
        message: err.message,
        stack: err.stack,
        sql: err.sql,
        apiKey: err.dummySecret,
      },
    };
  }
}
