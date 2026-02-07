import { z } from "zod";

export const createShoppingItemSchema = z.object({
  name: z.string().min(1).max(300),
});

export const updateShoppingItemSchema = z.object({
  name: z.string().min(1).max(300).optional(),
  isChecked: z.boolean().optional(),
});
