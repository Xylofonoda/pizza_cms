import { describe, it, expect } from "vitest";
import {
  createDeliveryOrderSchema,
  updateDeliveryOrderSchema,
  updateDeliveryStatusSchema,
} from "../deliveries.validation.js";

describe("Deliveries validation", () => {
  describe("createDeliveryOrderSchema", () => {
    it("accepts valid order", () => {
      const result = createDeliveryOrderSchema.safeParse({
        clientName: "John Doe",
        orderDetails: "2x Margherita, 1x Calzone",
        orderedAt: "2026-02-06T18:30:00Z",
        address: "123 Main Street, Prague",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty address", () => {
      const result = createDeliveryOrderSchema.safeParse({
        clientName: "John",
        orderDetails: "Pizza",
        orderedAt: "2026-02-06T18:30:00Z",
        address: "",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("updateDeliveryStatusSchema", () => {
    it("accepts DELIVERED status", () => {
      const result = updateDeliveryStatusSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "DELIVERED",
      });
      expect(result.success).toBe(true);
    });

    it("rejects unknown status", () => {
      const result = updateDeliveryStatusSchema.safeParse({
        id: "550e8400-e29b-41d4-a716-446655440000",
        status: "RETURNED",
      });
      expect(result.success).toBe(false);
    });
  });
});
