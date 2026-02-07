import { describe, it, expect } from "vitest";
import { hasPermission } from "../../policies/rbac.js";
import { rolePermissions } from "../../policies/permissions.js";

describe("RBAC — hasPermission", () => {
  it("OWNER has all permissions", () => {
    const allPerms = rolePermissions.OWNER;
    for (const perm of allPerms) {
      expect(hasPermission("OWNER", perm)).toBe(true);
    }
  });

  it("MANAGER cannot reset any password", () => {
    expect(hasPermission("MANAGER", "profiles:resetAnyPassword")).toBe(false);
  });

  it("MANAGER can create reservations", () => {
    expect(hasPermission("MANAGER", "reservations:create")).toBe(true);
  });

  it("DRIVER cannot create delivery orders", () => {
    expect(hasPermission("DRIVER", "deliveries:create")).toBe(false);
  });

  it("DRIVER can update delivery status", () => {
    expect(hasPermission("DRIVER", "deliveries:updateStatus")).toBe(true);
  });

  it("DRIVER cannot create in-house orders", () => {
    expect(hasPermission("DRIVER", "inHouseOrders:create")).toBe(false);
  });

  it("WORKER can CRUD in-house orders", () => {
    expect(hasPermission("WORKER", "inHouseOrders:read")).toBe(true);
    expect(hasPermission("WORKER", "inHouseOrders:create")).toBe(true);
    expect(hasPermission("WORKER", "inHouseOrders:update")).toBe(true);
    expect(hasPermission("WORKER", "inHouseOrders:delete")).toBe(true);
  });

  it("WORKER can only read reservations", () => {
    expect(hasPermission("WORKER", "reservations:read")).toBe(true);
    expect(hasPermission("WORKER", "reservations:create")).toBe(false);
    expect(hasPermission("WORKER", "reservations:update")).toBe(false);
    expect(hasPermission("WORKER", "reservations:delete")).toBe(false);
  });

  it("WORKER cannot access finance", () => {
    expect(hasPermission("WORKER", "finance:read")).toBe(false);
    expect(hasPermission("WORKER", "finance:create")).toBe(false);
  });

  it("WORKER can punch in/out and take breaks", () => {
    expect(hasPermission("WORKER", "shifts:punchInOut")).toBe(true);
    expect(hasPermission("WORKER", "shifts:takeBreak")).toBe(true);
  });

  it("WORKER cannot read all shifts", () => {
    expect(hasPermission("WORKER", "shifts:readAll")).toBe(false);
  });
});
