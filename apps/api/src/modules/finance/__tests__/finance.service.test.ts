import { describe, it, expect } from "vitest";
import {
  createSpendingSchema,
  createEarningSchema,
} from "../finance.validation.js";

describe("Finance validation", () => {
  describe("createSpendingSchema", () => {
    it("accepts valid spending", () => {
      expect(createSpendingSchema.safeParse({ note: "Flour delivery", price: 120.5 }).success).toBe(
        true,
      );
    });

    it("rejects negative price", () => {
      expect(createSpendingSchema.safeParse({ note: "Test", price: -10 }).success).toBe(false);
    });

    it("rejects empty note", () => {
      expect(createSpendingSchema.safeParse({ note: "", price: 10 }).success).toBe(false);
    });
  });

  describe("createEarningSchema", () => {
    it("accepts valid earning", () => {
      expect(
        createEarningSchema.safeParse({ note: "Daily sales", amount: 5430.0, date: "2026-02-06" })
          .success,
      ).toBe(true);
    });

    it("rejects invalid date format", () => {
      expect(
        createEarningSchema.safeParse({ note: "Test", amount: 100, date: "06-02-2026" }).success,
      ).toBe(false);
    });
  });
});
