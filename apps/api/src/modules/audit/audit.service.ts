import { AuditAction } from "@prisma/client";
import { prisma } from "../../core/db.js";
import { logger } from "../../core/logger.js";

async function log(
  userId: string,
  action: keyof typeof AuditAction,
  entity: string,
  entityId: string,
  changes?: Record<string, unknown>,
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: action as AuditAction,
        entity,
        entityId,
        changes: changes ? (changes as any) : undefined,
      },
    });
  } catch (err) {
    // Audit logging should never crash the request
    logger.error("Failed to write audit log", { error: (err as Error).message, entity, entityId });
  }
}

async function list(filters: { entity?: string; entityId?: string; limit?: number }) {
  return prisma.auditLog.findMany({
    where: {
      ...(filters.entity && { entity: filters.entity }),
      ...(filters.entityId && { entityId: filters.entityId }),
    },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: filters.limit ?? 100,
  });
}

export const auditService = { log, list };
