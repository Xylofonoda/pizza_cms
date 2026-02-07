import { describe, it, expect } from "vitest";
import {
  loginSchema,
  registerSchema,
  changePasswordSchema,
  createInviteLinkSchema,
} from "../auth.validation.js";

describe("Auth validation schemas", () => {
  describe("loginSchema", () => {
    it("accepts valid input", () => {
      const result = loginSchema.safeParse({ email: "a@b.com", password: "123456" });
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = loginSchema.safeParse({ email: "not-email", password: "123456" });
      expect(result.success).toBe(false);
    });

    it("rejects empty password", () => {
      const result = loginSchema.safeParse({ email: "a@b.com", password: "" });
      expect(result.success).toBe(false);
    });
  });

  describe("registerSchema", () => {
    const validInput = {
      token: "550e8400-e29b-41d4-a716-446655440000",
      email: "new@user.com",
      password: "secure123",
      name: "John",
      surname: "Doe",
    };

    it("accepts valid input", () => {
      expect(registerSchema.safeParse(validInput).success).toBe(true);
    });

    it("rejects short password", () => {
      expect(registerSchema.safeParse({ ...validInput, password: "12" }).success).toBe(false);
    });

    it("rejects invalid token", () => {
      expect(registerSchema.safeParse({ ...validInput, token: "bad" }).success).toBe(false);
    });
  });

  describe("changePasswordSchema", () => {
    it("rejects short new password", () => {
      const result = changePasswordSchema.safeParse({ currentPassword: "old", newPassword: "12" });
      expect(result.success).toBe(false);
    });
  });

  describe("createInviteLinkSchema", () => {
    it("accepts valid roles", () => {
      for (const role of ["OWNER", "MANAGER", "DRIVER", "WORKER"]) {
        expect(createInviteLinkSchema.safeParse({ role }).success).toBe(true);
      }
    });

    it("rejects unknown role", () => {
      expect(createInviteLinkSchema.safeParse({ role: "ADMIN" }).success).toBe(false);
    });
  });
});
