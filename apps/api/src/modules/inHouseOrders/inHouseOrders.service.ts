import { InHouseOrderStatus } from "@prisma/client";
import { prisma } from "../../core/db.js";
import { NotFoundError } from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";

export async function listInHouseOrders(status?: InHouseOrderStatus) {
  const where = status ? { status } : {};
  return prisma.inHouseOrder.findMany({
    where,
    include: { creator: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInHouseOrder(id: string) {
  const order = await prisma.inHouseOrder.findUnique({
    where: { id },
    include: { creator: true },
  });
  if (!order) throw new NotFoundError("InHouseOrder", id);
  return order;
}

export async function createInHouseOrder(
  userId: string,
  input: { tableNumber: number; orderDetails: string; notes?: string | null },
) {
  const order = await prisma.inHouseOrder.create({
    data: {
      tableNumber: input.tableNumber,
      orderDetails: input.orderDetails,
      notes: input.notes,
      createdBy: userId,
    },
    include: { creator: true },
  });

  await auditService.log(userId, "CREATE", "InHouseOrder", order.id, input);
  return order;
}

export async function updateInHouseOrder(
  userId: string,
  id: string,
  input: {
    tableNumber?: number;
    orderDetails?: string;
    notes?: string | null;
    status?: InHouseOrderStatus;
  },
) {
  const existing = await prisma.inHouseOrder.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("InHouseOrder", id);

  const order = await prisma.inHouseOrder.update({
    where: { id },
    data: {
      ...(input.tableNumber !== undefined && { tableNumber: input.tableNumber }),
      ...(input.orderDetails !== undefined && { orderDetails: input.orderDetails }),
      ...(input.notes !== undefined && { notes: input.notes }),
      ...(input.status !== undefined && { status: input.status }),
    },
    include: { creator: true },
  });

  await auditService.log(userId, "UPDATE", "InHouseOrder", id, input);
  return order;
}

export async function deleteInHouseOrder(userId: string, id: string) {
  const existing = await prisma.inHouseOrder.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("InHouseOrder", id);

  await prisma.inHouseOrder.delete({ where: { id } });
  await auditService.log(userId, "DELETE", "InHouseOrder", id);
  return true;
}

export const inHouseOrdersService = {
  listInHouseOrders,
  getInHouseOrder,
  createInHouseOrder,
  updateInHouseOrder,
  deleteInHouseOrder,
};
