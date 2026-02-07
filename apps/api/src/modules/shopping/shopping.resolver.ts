import { shoppingService } from "./shopping.service.js";
import {
  createShoppingItemSchema,
  updateShoppingItemSchema,
} from "./shopping.validation.js";
import { requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const shoppingResolvers = {
  Query: {
    shoppingItems: async (_: unknown, __: unknown, ctx: GqlContext) => {
      requirePermission(ctx, "shopping:read");
      return shoppingService.listShoppingItems();
    },
  },

  Mutation: {
    createShoppingItem: async (_: unknown, args: { name: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shopping:create");
      const input = createShoppingItemSchema.parse(args);
      return shoppingService.createShoppingItem(user.id, input.name);
    },

    updateShoppingItem: async (
      _: unknown,
      args: { id: string; name?: string; isChecked?: boolean },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "shopping:update");
      const input = updateShoppingItemSchema.parse({ name: args.name, isChecked: args.isChecked });
      return shoppingService.updateShoppingItem(user.id, args.id, input);
    },

    deleteShoppingItem: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shopping:delete");
      return shoppingService.deleteShoppingItem(user.id, args.id);
    },

    resetShoppingItem: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shopping:reset");
      return shoppingService.resetShoppingItem(user.id, args.id);
    },

    resetAllShoppingItems: async (_: unknown, __: unknown, ctx: GqlContext) => {
      const user = requirePermission(ctx, "shopping:reset");
      return shoppingService.resetAllShoppingItems(user.id);
    },
  },
};
