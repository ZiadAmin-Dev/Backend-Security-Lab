/**
 * gRPC looks different on the wire but the security questions are the same.
 *
 * Who is calling? What may they do? How big is the message? Is reflection on?
 * Credentials travel in metadata, not in method parameters or URLs. TLS (and
 * mTLS between services) protects the channel; it does not authorize a method.
 */

export interface GrpcContext {
  readonly tls: boolean;
  readonly mtls: boolean;
  readonly metadata: Readonly<Record<string, string>>;
  readonly method: string;
}

export interface GrpcIdentity {
  readonly roles: readonly string[];
}

type Decision = 'OK' | 'UNAUTHENTICATED' | 'PERMISSION_DENIED';

const METHOD_ROLES: Readonly<Record<string, string>> = {
  'orders.Get': 'reader',
  'orders.Admin': 'admin',
};

export function grpcDecide(context: GrpcContext, identity: GrpcIdentity | undefined): Decision {
  // An unencrypted channel exposes metadata and messages. Refuse it.
  if (!context.tls) return 'UNAUTHENTICATED';
  const required = METHOD_ROLES[context.method];
  // Unknown method: no role to check, no information about the service surface.
  if (required === undefined) return 'PERMISSION_DENIED';

  const token = context.metadata['authorization'] ?? '';
  if (!token.startsWith('Bearer ') || token.length <= 7) return 'UNAUTHENTICATED';
  if (identity === undefined) return 'UNAUTHENTICATED';
  if (!identity.roles.includes(required)) return 'PERMISSION_DENIED';
  return 'OK';
}

export const MAX_MESSAGE_BYTES = 4 * 1024 * 1024;

export function withinMessageLimit(bytes: number): boolean {
  // A stream can still carry many individually valid messages. Bound message
  // count and session duration separately in the service.
  return bytes > 0 && bytes <= MAX_MESSAGE_BYTES;
}

export function reflectionAllowed(environment: 'production' | 'development'): boolean {
  // Reflection hands an attacker the full method and schema list. Useful in
  // development, dangerous in production.
  return environment === 'development';
}

export function publicError(decision: Decision): string {
  // Generic client-facing errors; details go to server-side logs only.
  return decision === 'UNAUTHENTICATED' ? 'Authentication required' : 'Permission denied';
}
