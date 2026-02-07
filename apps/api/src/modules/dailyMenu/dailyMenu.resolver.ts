import { dailyMenuService } from "./dailyMenu.service.js";
import {
  upsertDailyMenuSchema,
  updateDailyMenuItemSchema,
} from "./dailyMenu.validation.js";
import { requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const dailyMenuResolvers = {
  Query: {
    weeklyMenu: async (_: unknown, args: { weekStart: string }, ctx: GqlContext) => {
      requirePermission(ctx, "dailyMenu:read");
      return dailyMenuService.getWeeklyMenu(args.weekStart);
    },

    dailyMenu: async (
      _: unknown,
      args: { dayOfWeek: string; weekStart: string },
      ctx: GqlContext,
    ) => {
      requirePermission(ctx, "dailyMenu:read");
      return dailyMenuService.getDailyMenu(args.dayOfWeek as any, args.weekStart);
    },
  },

  Mutation: {
    upsertDailyMenu: async (
      _: unknown,
      args: { dayOfWeek: string; weekStart: string; items: any[] },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "dailyMenu:create");
      const input = upsertDailyMenuSchema.parse(args);
      return dailyMenuService.upsertDailyMenu(
        user.id,
        input.dayOfWeek,
        input.weekStart,
        input.items,
      );
    },

    updateDailyMenuItem: async (
      _: unknown,
      args: { id: string; input: any },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "dailyMenu:update");
      const input = updateDailyMenuItemSchema.parse(args.input);
      return dailyMenuService.updateDailyMenuItem(user.id, args.id, input);
    },

    deleteDailyMenu: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "dailyMenu:delete");
      return dailyMenuService.deleteDailyMenu(user.id, args.id);
    },
  },
};
