import { describe, it, expect } from "vitest";
import {
  createShoppingItemSchema,
  updateShoppingItemSchema,
} from "../shopping.validation.js";

describe("Shopping validation", () => {
  describe("createShoppingItemSchema", () => {
    it("accepts valid item", () => {
      expect(createShoppingItemSchema.safeParse({ name: "Flour 25kg" }).success).toBe(true);
    });

    it("rejects empty name", () => {
      expect(createShoppingItemSchema.safeParse({ name: "" }).success).toBe(false);
    });
  });

  describe("updateShoppingItemSchema", () => {
    it("accepts partial update", () => {
      expect(updateShoppingItemSchema.safeParse({ isChecked: true }).success).toBe(true);
    });
  });
});
