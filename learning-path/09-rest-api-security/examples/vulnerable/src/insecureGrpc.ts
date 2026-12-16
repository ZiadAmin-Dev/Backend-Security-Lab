/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * TLS ignored, metadata ignored, reflection on in production. No gRPC server
 * runs in the lab — these are the decisions a service would have made.
 */

export interface LooseContext {
  tls: boolean;
  metadata: Readonly<Record<string, string>>;
  method: string;
}

export function decide(_context: LooseContext): 'OK' {
  // Any method on a plaintext channel is accepted. Missing credentials do not
  // matter, and reflection advertises every method to whoever asks.
  return 'OK';
}

export function reflectionEnabled(_production: boolean): boolean {
  return true;
}
