import { Role } from "@prisma/client";
import { Permission, rolePermissions } from "./permissions.js";
import { ForbiddenError, AuthenticationError } from "../core/errors.js";
import type { GqlContext } from "../graphql/context.js";

/**
 * Check whether a role has a specific permission.
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}

/**
 * Require an authenticated user on the context.
 * Throws AuthenticationError if not logged in.
 */
export function requireAuth(ctx: GqlContext) {
  if (!ctx.user) {
    throw new AuthenticationError();
  }
  return ctx.user;
}

/**
 * Require the authenticated user to hold a specific permission.
 */
export function requirePermission(ctx: GqlContext, permission: Permission) {
  const user = requireAuth(ctx);
  if (!hasPermission(user.role, permission)) {
    throw new ForbiddenError(
      `Role "${user.role}" lacks permission "${permission}"`,
    );
  }
  return user;
}

/**
 * Prevent non‑owner users from targeting the owner.
 * (Manager can manage everyone *except* the owner.)
 */
export function preventOwnerTargeting(
  actorRole: Role,
  targetRole: Role,
  action: string,
) {
  if (targetRole === "OWNER" && actorRole !== "OWNER") {
    throw new ForbiddenError(`Only the owner can ${action} the owner account`);
  }
}
