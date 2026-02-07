import { z } from "zod";

export const createInHouseOrderSchema = z.object({
  tableNumber: z.number().int().min(1).max(15),
  orderDetails: z.string().min(1).max(2000),
  notes: z.string().max(500).optional().nullable(),
});

export const updateInHouseOrderSchema = z.object({
  tableNumber: z.number().int().min(1).max(15).optional(),
  orderDetails: z.string().min(1).max(2000).optional(),
  notes: z.string().max(500).optional().nullable(),
  status: z.enum(["PENDING", "PREPARING", "SERVED", "PAID", "CANCELLED"]).optional(),
});
