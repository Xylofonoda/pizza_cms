import { z } from "zod";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const createReservationSchema = z
  .object({
    tableNumber: z.number().int().min(1).max(15),
    customerName: z.string().min(1).max(200),
    customerPhone: z.string().max(30).optional().nullable(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
    startTime: z.string().regex(timeRegex, "startTime must be HH:mm"),
    endTime: z.string().regex(timeRegex, "endTime must be HH:mm"),
    notes: z.string().max(500).optional().nullable(),
  })
  .refine((d) => d.startTime < d.endTime, {
    message: "startTime must be before endTime",
  })
  .refine((d) => d.startTime >= "09:00", {
    message: "Restaurant opens at 09:00",
  })
  .refine((d) => d.endTime <= "22:00", {
    message: "Restaurant closes at 22:00",
  });

export const updateReservationSchema = z
  .object({
    customerName: z.string().min(1).max(200).optional(),
    customerPhone: z.string().max(30).optional().nullable(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    startTime: z.string().regex(timeRegex).optional(),
    endTime: z.string().regex(timeRegex).optional(),
    notes: z.string().max(500).optional().nullable(),
  })
  .refine(
    (d) => {
      if (d.startTime && d.endTime) return d.startTime < d.endTime;
      return true;
    },
    { message: "startTime must be before endTime" },
  );
