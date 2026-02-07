import { z } from "zod";

export const createSpendingSchema = z.object({
  note: z.string().min(1).max(500),
  price: z.number().positive("Price must be positive"),
});

export const createEarningSchema = z.object({
  note: z.string().min(1).max(500),
  amount: z.number().positive("Amount must be positive"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
});
