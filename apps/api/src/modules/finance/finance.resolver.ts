import { financeService } from "./finance.service.js";
import {
  createSpendingSchema,
  createEarningSchema,
} from "./finance.validation.js";
import { requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const financeResolvers = {
  Query: {
    spendings: async (_: unknown, args: { from?: string; to?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "finance:read");
      return financeService.listSpendings(args.from, args.to);
    },

    earnings: async (_: unknown, args: { from?: string; to?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "finance:read");
      return financeService.listEarnings(args.from, args.to);
    },

    exportSpendingsUrl: async (_: unknown, args: { from?: string; to?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "finance:export");
      return financeService.exportSpendings(args.from, args.to);
    },

    exportEarningsUrl: async (_: unknown, args: { from?: string; to?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "finance:export");
      return financeService.exportEarnings(args.from, args.to);
    },
  },

  Mutation: {
    createSpending: async (_: unknown, args: { input: any }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "finance:create");
      const input = createSpendingSchema.parse(args.input);
      return financeService.createSpending(user.id, input.note, input.price);
    },

    deleteSpending: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "finance:delete");
      return financeService.deleteSpending(user.id, args.id);
    },

    createEarning: async (_: unknown, args: { input: any }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "finance:create");
      const input = createEarningSchema.parse(args.input);
      return financeService.createEarning(user.id, input.note, input.amount, input.date);
    },

    deleteEarning: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "finance:delete");
      return financeService.deleteEarning(user.id, args.id);
    },
  },
};
