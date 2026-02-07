import { useAuth, Role } from "./useAuth";

type Permission =
  | "reservations:read"
  | "reservations:write"
  | "inHouseOrders:access"
  | "shopping:access"
  | "dailyMenu:access"
  | "finance:access"
  | "deliveries:access"
  | "deliveries:manage"
  | "deliveries:updateStatus"
  | "staff:manage"
  | "staff:tracker"
  | "invites:manage"
  | "audit:access";

const rolePermissions: Record<Role, Permission[]> = {
  OWNER: [
    "reservations:read",
    "reservations:write",
    "inHouseOrders:access",
    "shopping:access",
    "dailyMenu:access",
    "finance:access",
    "deliveries:access",
    "deliveries:manage",
    "deliveries:updateStatus",
    "staff:manage",
    "staff:tracker",
    "invites:manage",
    "audit:access",
  ],
  MANAGER: [
    "reservations:read",
    "reservations:write",
    "inHouseOrders:access",
    "shopping:access",
    "dailyMenu:access",
    "finance:access",
    "deliveries:access",
    "deliveries:manage",
    "staff:manage",
    "staff:tracker",
    "invites:manage",
    "audit:access",
  ],
  DRIVER: [
    "deliveries:access",
    "deliveries:updateStatus",
  ],
  WORKER: [
    "reservations:read",
    "inHouseOrders:access",
  ],
};

export function usePermissions() {
  const { user } = useAuth();

  function can(permission: Permission): boolean {
    if (!user) return false;
    return rolePermissions[user.role]?.includes(permission) ?? false;
  }

  function isRole(...roles: Role[]): boolean {
    if (!user) return false;
    return roles.includes(user.role);
  }

  return { can, isRole };
}
