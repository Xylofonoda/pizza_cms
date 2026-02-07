import { deliveriesService } from "./deliveries.service.js";
import {
  createDeliveryOrderSchema,
  updateDeliveryOrderSchema,
  updateDeliveryStatusSchema,
} from "./deliveries.validation.js";
import { requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const deliveriesResolvers = {
  Query: {
    deliveryOrders: async (_: unknown, args: { status?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "deliveries:read");
      return deliveriesService.listDeliveryOrders(args.status as any);
    },

    deliveryOrder: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      requirePermission(ctx, "deliveries:read");
      return deliveriesService.getDeliveryOrder(args.id);
    },
  },

  Mutation: {
    createDeliveryOrder: async (_: unknown, args: { input: any }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "deliveries:create");
      const input = createDeliveryOrderSchema.parse(args.input);
      return deliveriesService.createDeliveryOrder(user.id, input);
    },

    updateDeliveryOrder: async (
      _: unknown,
      args: { id: string; input: any },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "deliveries:update");
      const input = updateDeliveryOrderSchema.parse(args.input);
      return deliveriesService.updateDeliveryOrder(user.id, args.id, input);
    },

    deleteDeliveryOrder: async (_: unknown, args: { id: string }, ctx: GqlContext) => {
      const user = requirePermission(ctx, "deliveries:delete");
      return deliveriesService.deleteDeliveryOrder(user.id, args.id);
    },

    updateDeliveryStatus: async (
      _: unknown,
      args: { id: string; status: string },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "deliveries:updateStatus");
      const input = updateDeliveryStatusSchema.parse(args);
      return deliveriesService.updateDeliveryStatus(user.id, input.id, input.status);
    },
  },
};
