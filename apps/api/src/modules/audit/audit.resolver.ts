import { auditService } from "./audit.service.js";
import { requirePermission } from "../../policies/rbac.js";
import type { GqlContext } from "../../graphql/context.js";

export const auditResolvers = {
  Query: {
    auditLogs: async (
      _: unknown,
      args: { entity?: string; entityId?: string; limit?: number },
      ctx: GqlContext,
    ) => {
      requirePermission(ctx, "audit:read");
      const logs = await auditService.list(args);
      return logs.map((l) => ({
        ...l,
        changes: l.changes ? JSON.stringify(l.changes) : null,
      }));
    },
  },
};
