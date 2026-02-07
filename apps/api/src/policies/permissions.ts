import { Role } from "@prisma/client";

// ─── Permission keys ────────────────────────────────────────────────
export type Permission =
  // Reservations
  | "reservations:read"
  | "reservations:create"
  | "reservations:update"
  | "reservations:delete"
  // In-house orders
  | "inHouseOrders:read"
  | "inHouseOrders:create"
  | "inHouseOrders:update"
  | "inHouseOrders:delete"
  // Shopping list
  | "shopping:read"
  | "shopping:create"
  | "shopping:update"
  | "shopping:delete"
  | "shopping:reset"
  // Daily menu
  | "dailyMenu:read"
  | "dailyMenu:create"
  | "dailyMenu:update"
  | "dailyMenu:delete"
  // Finance
  | "finance:read"
  | "finance:create"
  | "finance:delete"
  | "finance:export"
  // Delivery orders
  | "deliveries:read"
  | "deliveries:create"
  | "deliveries:update"
  | "deliveries:delete"
  | "deliveries:updateStatus"
  // Staff / employees
  | "staff:read"
  | "staff:manage"
  | "staff:assignRoles"
  | "staff:terminate"
  // Shifts / breaks
  | "shifts:punchInOut"
  | "shifts:takeBreak"
  | "shifts:readAll"
  // Invites
  | "invites:create"
  | "invites:revoke"
  // Profiles
  | "profiles:readOwn"
  | "profiles:readAll"
  | "profiles:updateOwn"
  | "profiles:resetAnyPassword"
  // Audit
  | "audit:read";

// ─── Role → Permissions map ─────────────────────────────────────────
export const rolePermissions: Record<Role, Permission[]> = {
  OWNER: [
    "reservations:read",
    "reservations:create",
    "reservations:update",
    "reservations:delete",
    "inHouseOrders:read",
    "inHouseOrders:create",
    "inHouseOrders:update",
    "inHouseOrders:delete",
    "shopping:read",
    "shopping:create",
    "shopping:update",
    "shopping:delete",
    "shopping:reset",
    "dailyMenu:read",
    "dailyMenu:create",
    "dailyMenu:update",
    "dailyMenu:delete",
    "finance:read",
    "finance:create",
    "finance:delete",
    "finance:export",
    "deliveries:read",
    "deliveries:create",
    "deliveries:update",
    "deliveries:delete",
    "deliveries:updateStatus",
    "staff:read",
    "staff:manage",
    "staff:assignRoles",
    "staff:terminate",
    "shifts:punchInOut",
    "shifts:takeBreak",
    "shifts:readAll",
    "invites:create",
    "invites:revoke",
    "profiles:readOwn",
    "profiles:readAll",
    "profiles:updateOwn",
    "profiles:resetAnyPassword",
    "audit:read",
  ],

  MANAGER: [
    "reservations:read",
    "reservations:create",
    "reservations:update",
    "reservations:delete",
    "inHouseOrders:read",
    "inHouseOrders:create",
    "inHouseOrders:update",
    "inHouseOrders:delete",
    "shopping:read",
    "shopping:create",
    "shopping:update",
    "shopping:delete",
    "shopping:reset",
    "dailyMenu:read",
    "dailyMenu:create",
    "dailyMenu:update",
    "dailyMenu:delete",
    "finance:read",
    "finance:create",
    "finance:delete",
    "finance:export",
    "deliveries:read",
    "deliveries:create",
    "deliveries:update",
    "deliveries:delete",
    "staff:read",
    "staff:manage",
    "staff:assignRoles",
    "staff:terminate",
    "shifts:punchInOut",
    "shifts:takeBreak",
    "shifts:readAll",
    "invites:create",
    "invites:revoke",
    "profiles:readOwn",
    "profiles:readAll",
    "profiles:updateOwn",
    "audit:read",
  ],

  DRIVER: [
    "deliveries:read",
    "deliveries:updateStatus",
    "shifts:punchInOut",
    "shifts:takeBreak",
    "profiles:readOwn",
    "profiles:updateOwn",
  ],

  WORKER: [
    "reservations:read",
    "inHouseOrders:read",
    "inHouseOrders:create",
    "inHouseOrders:update",
    "inHouseOrders:delete",
    "shifts:punchInOut",
    "shifts:takeBreak",
    "profiles:readOwn",
    "profiles:updateOwn",
  ],
};
