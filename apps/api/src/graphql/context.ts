import { Role } from "@prisma/client";

/**
 * The payload stored on the GraphQL context after JWT verification.
 */
export interface AuthPayload {
  id: string;
  email: string;
  name: string;
  surname: string;
  role: Role;
  isActive: boolean;
}

/**
 * GraphQL context available in every resolver.
 */
export interface GqlContext {
  user: AuthPayload | null;
}

/**
 * Build the context for each incoming GraphQL request.
 * The auth middleware already attached `req.user`.
 */
export function buildContext({ req }: { req: any }): GqlContext {
  return {
    user: (req as any).user ?? null,
  };
}
