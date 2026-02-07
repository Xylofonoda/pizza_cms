import { describe, it, expect } from "vitest";
import {
  createInHouseOrderSchema,
  updateInHouseOrderSchema,
} from "../inHouseOrders.validation.js";

describe("InHouseOrders validation", () => {
  describe("createInHouseOrderSchema", () => {
    it("accepts valid order", () => {
      const result = createInHouseOrderSchema.safeParse({
        tableNumber: 3,
        orderDetails: "Margherita x2, Cola x1",
      });
      expect(result.success).toBe(true);
    });

    it("rejects table > 15", () => {
      const result = createInHouseOrderSchema.safeParse({
        tableNumber: 16,
        orderDetails: "Test",
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty orderDetails", () => {
      const result = createInHouseOrderSchema.safeParse({
        tableNumber: 1,
        orderDetails: "",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateInHouseOrderSchema", () => {
    it("accepts partial update", () => {
      const result = updateInHouseOrderSchema.safeParse({ status: "SERVED" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid status", () => {
      const result = updateInHouseOrderSchema.safeParse({ status: "DONE" });
      expect(result.success).toBe(false);
    });
  });
});
