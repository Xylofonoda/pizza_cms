import { z } from "zod";

export const startBreakSchema = z.object({
  isLunch: z.boolean().optional().default(false),
});
