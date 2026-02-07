import { describe, it, expect } from "vitest";
import {
  createReservationSchema,
  updateReservationSchema,
} from "../reservations.validation.js";

describe("Reservations validation", () => {
  const valid = {
    tableNumber: 5,
    customerName: "Mario",
    date: "2026-03-15",
    startTime: "17:00",
    endTime: "19:00",
  };

  describe("createReservationSchema", () => {
    it("accepts valid reservation", () => {
      expect(createReservationSchema.safeParse(valid).success).toBe(true);
    });

    it("rejects table number > 15", () => {
      expect(createReservationSchema.safeParse({ ...valid, tableNumber: 20 }).success).toBe(false);
    });

    it("rejects startTime after endTime", () => {
      expect(
        createReservationSchema.safeParse({ ...valid, startTime: "20:00", endTime: "18:00" }).success,
      ).toBe(false);
    });

    it("rejects reservation before opening", () => {
      expect(
        createReservationSchema.safeParse({ ...valid, startTime: "08:00" }).success,
      ).toBe(false);
    });

    it("rejects reservation after closing", () => {
      expect(
        createReservationSchema.safeParse({ ...valid, endTime: "23:00" }).success,
      ).toBe(false);
    });

    it("rejects invalid time format", () => {
      expect(
        createReservationSchema.safeParse({ ...valid, startTime: "9:00" }).success,
      ).toBe(false);
    });
  });

  describe("updateReservationSchema", () => {
    it("accepts partial update", () => {
      expect(updateReservationSchema.safeParse({ customerName: "Luigi" }).success).toBe(true);
    });

    it("rejects if startTime > endTime when both given", () => {
      expect(
        updateReservationSchema.safeParse({ startTime: "20:00", endTime: "18:00" }).success,
      ).toBe(false);
    });
  });
});
