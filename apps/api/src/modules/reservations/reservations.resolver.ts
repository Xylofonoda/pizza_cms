import { reservationsService } from "./reservations.service.js";
import {
  createReservationSchema,
  updateReservationSchema,
} from "./reservations.validation.js";
import { requireAuth, requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const reservationsResolvers = {
  Query: {
    reservations: async (_: unknown, args: { date?: string }, ctx: GqlContext) => {
      requirePermission(ctx, "reservations:read");
      return reservationsService.listReservations(args.date);
    },

    tables: async (_: unknown, __: unknown, ctx: GqlContext) => {
      requirePermission(ctx, "reservations:read");
      return reservationsService.listTables();
    },

    tableReservations: async (
      _: unknown,
      args: { tableNumber: number; date: string },
      ctx: GqlContext,
    ) => {
      requirePermission(ctx, "reservations:read");
      return reservationsService.getTableReservations(args.tableNumber, args.date);
    },
  },

  Mutation: {
    createReservation: async (
      _: unknown,
      args: { input: any },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "reservations:create");
      const input = createReservationSchema.parse(args.input);
      return reservationsService.createReservation(user.id, input);
    },

    updateReservation: async (
      _: unknown,
      args: { id: string; input: any },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "reservations:update");
      const input = updateReservationSchema.parse(args.input);
      return reservationsService.updateReservation(user.id, args.id, input);
    },

    deleteReservation: async (
      _: unknown,
      args: { id: string },
      ctx: GqlContext,
    ) => {
      const user = requirePermission(ctx, "reservations:delete");
      return reservationsService.deleteReservation(user.id, args.id);
    },
  },
};
