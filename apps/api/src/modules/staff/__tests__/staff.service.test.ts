import { describe, it, expect } from "vitest";
import { startBreakSchema } from "../staff.validation.js";

describe("Staff validation", () => {
  describe("startBreakSchema", () => {
    it("defaults isLunch to false", () => {
      const result = startBreakSchema.parse({});
      expect(result.isLunch).toBe(false);
    });

    it("accepts isLunch true", () => {
      const result = startBreakSchema.parse({ isLunch: true });
      expect(result.isLunch).toBe(true);
    });
  });
});
