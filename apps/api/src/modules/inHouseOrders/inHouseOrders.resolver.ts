import { inHouseOrdersService } from "./inHouseOrders.service.js";
import {
  createInHouseOrderSchema,
  updateInHouseOrderSchema,
} from "./inHouseOrders.validation.js";
import { requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const inHouseOrdersResolvers = {
  Query: {
    inHouseOrders: async (_: unknown, args: { status?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "inHouseOrders:read");
      return inHouseOrdersService.listInHouseOrders(args.status as any);
    },

    inHouseOrder: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      requirePermission(ctx, "inHouseOrders:read");
      return inHouseOrdersService.getInHouseOrder(args.id);
    },
  },

  Mutation: {
    createInHouseOrder: async (_: unknown, args: { input: any }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "inHouseOrders:create");
      const input = createInHouseOrderSchema.parse(args.input);
      return inHouseOrdersService.createInHouseOrder(user.id, input);
    },

    updateInHouseOrder: async (_: unknown, args: { id: string; input: any }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "inHouseOrders:update");
      const input = updateInHouseOrderSchema.parse(args.input);
      return inHouseOrdersService.updateInHouseOrder(user.id, args.id, input);
    },

    deleteInHouseOrder: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "inHouseOrders:delete");
      return inHouseOrdersService.deleteInHouseOrder(user.id, args.id);
    },
  },
};
