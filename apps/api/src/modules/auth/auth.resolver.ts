import { authService } from "./auth.service.js";
import {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  resetPasswordSchema,
  createInviteLinkSchema,
  updateUserRoleSchema,
} from "./auth.validation.js";
import { requireAuth, requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const authResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: GqlContext) => {
      const user = requireAuth(ctx);
      return authService.getProfile(user.id);
    },

    users: async (_: unknown, __: unknown, ctx: GqlContext) => {
      requirePermission(ctx, "staff:read");
      return authService.listUsers();
    },

    inviteLinks: async (_: unknown, __: unknown, ctx: GqlContext) => {
      requirePermission(ctx, "invites:create");
      return authService.listInviteLinks();
    },
  },

  Mutation: {
    login: async (_: unknown, args: { email: string; password: string }) => {
      const input = loginSchema.parse(args);
      return authService.login(input.email, input.password);
    },

    register: async (
      _: unknown,
      args: { token: string; email: string; password: string; name: string; surname: string },
    ) => {
      const input = registerSchema.parse(args);
      return authService.register(input.token, input.email, input.password, input.name, input.surname);
    },

    changePassword: async (
      _: unknown,
      args: { currentPassword: string; newPassword: string },
      ctx: GqlContext,
    ) => {
      const user = requireAuth(ctx);
      const input = changePasswordSchema.parse(args);
      return authService.changePassword(user.id, input.currentPassword, input.newPassword);
    },

    resetUserPassword: async (
      _: unknown,
      args: { userId: string; newPassword: string },
      ctx: GqlContext,
    ) => {
      const actor = requirePermission(ctx, "profiles:resetAnyPassword");
      const input = resetPasswordSchema.parse(args);
      return authService.resetUserPassword(actor.id, actor.role, input.userId, input.newPassword);
    },

    createInviteLink: async (
      _: unknown,
      args: { role: string },
      ctx: GqlContext,
    ) => {
      const actor = requirePermission(ctx, "invites:create");
      const input = createInviteLinkSchema.parse(args);
      return authService.createInviteLink(actor.id, input.role);
    },

    revokeInviteLink: async (
      _: unknown,
      args: { id: string },
      ctx: GqlContext,
    ) => {
      const actor = requirePermission(ctx, "invites:revoke");
      return authService.revokeInviteLink(actor.id, args.id);
    },

    terminateEmployee: async (
      _: unknown,
      args: { userId: string },
      ctx: GqlContext,
    ) => {
      const actor = requirePermission(ctx, "staff:terminate");
      return authService.terminateEmployee(actor.id, actor.role, args.userId);
    },

    updateUserRole: async (
      _: unknown,
      args: { userId: string; role: string },
      ctx: GqlContext,
    ) => {
      const actor = requirePermission(ctx, "staff:assignRoles");
      const input = updateUserRoleSchema.parse(args);
      return authService.updateUserRole(actor.id, actor.role, input.userId, input.role);
    },
  },
};
