import { staffService } from "./staff.service.js";
import { startBreakSchema } from "./staff.validation.js";
import { requireAuth, requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const staffResolvers = {
  Query: {
    onDutyEmployees: async (_: unknown, __: unknown, ctx: GqlContext) => {
      requireAuth(ctx);
      return staffService.getOnDutyEmployees();
    },

    myCurrentShift: async (_: unknown, __: unknown, ctx: GqlContext) => {
      const user = requireAuth(ctx);
      return staffService.getCurrentShift(user.id);
    },

    employeeTracker: async (_: unknown, __: unknown, ctx: GqlContext) => {
      requirePermission(ctx, "shifts:readAll");
      return staffService.getEmployeeTracker();
    },
  },

  Mutation: {
    punchIn: async (_: unknown, __: unknown, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shifts:punchInOut");
      return staffService.punchIn(user.id);
    },

    punchOut: async (_: unknown, __: unknown, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shifts:punchInOut");
      return staffService.punchOut(user.id);
    },

    startBreak: async (
      _: unknown,
      args: { isLunch?: boolean },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "shifts:takeBreak");
      const input = startBreakSchema.parse(args);
      return staffService.startBreak(user.id, input.isLunch);
    },

    endBreak: async (_: unknown, __: unknown, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shifts:takeBreak");
      return staffService.endBreak(user.id);
    },
  },
};
