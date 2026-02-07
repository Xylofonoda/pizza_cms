import { describe, it, expect } from "vitest";
import {
  upsertDailyMenuSchema,
  updateDailyMenuItemSchema,
} from "../dailyMenu.validation.js";

describe("DailyMenu validation", () => {
  describe("upsertDailyMenuSchema", () => {
    it("accepts valid menu", () => {
      const result = upsertDailyMenuSchema.safeParse({
        dayOfWeek: "MONDAY",
        weekStart: "2026-02-09",
        items: [
          { type: "SOUP", name: "Tomato soup" },
          { type: "MEAL", name: "Margherita" },
          { type: "MEAL", name: "Pepperoni" },
          { type: "MEAL", name: "Quattro Formaggi" },
        ],
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid day", () => {
      const result = upsertDailyMenuSchema.safeParse({
        dayOfWeek: "SUNDAY",
        weekStart: "2026-02-09",
        items: [{ type: "SOUP", name: "Test" }],
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty items", () => {
      const result = upsertDailyMenuSchema.safeParse({
        dayOfWeek: "MONDAY",
        weekStart: "2026-02-09",
        items: [],
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateDailyMenuItemSchema", () => {
    it("accepts crossOut toggle", () => {
      expect(updateDailyMenuItemSchema.safeParse({ isCrossedOut: true }).success).toBe(true);
    });
  });
});
