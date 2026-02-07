import { z } from "zod";

export const createDeliveryOrderSchema = z.object({
  clientName: z.string().min(1).max(200),
  orderDetails: z.string().min(1).max(2000),
  orderedAt: z.string().min(1),
  address: z.string().min(1).max(500),
  driverId: z.string().uuid().optional().nullable(),
});

export const updateDeliveryOrderSchema = z.object({
  clientName: z.string().min(1).max(200).optional(),
  orderDetails: z.string().min(1).max(2000).optional(),
  orderedAt: z.string().optional(),
  address: z.string().min(1).max(500).optional(),
  driverId: z.string().uuid().optional().nullable(),
  status: z.enum(["PENDING", "DELIVERED", "UNDELIVERED"]).optional(),
});

export const updateDeliveryStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["PENDING", "DELIVERED", "UNDELIVERED"]),
});
