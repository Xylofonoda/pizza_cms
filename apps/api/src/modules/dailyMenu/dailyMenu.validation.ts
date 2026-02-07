import { z } from "zod";

export const dailyMenuItemInputSchema = z.object({
  type: z.enum(["SOUP", "MEAL"]),
  name: z.string().min(1).max(300),
  position: z.number().int().min(0).optional(),
});

export const upsertDailyMenuSchema = z.object({
  dayOfWeek: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"]),
  weekStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  items: z.array(dailyMenuItemInputSchema).min(1).max(10),
});

export const updateDailyMenuItemSchema = z.object({
  name: z.string().min(1).max(300).optional(),
  isCrossedOut: z.boolean().optional(),
});
