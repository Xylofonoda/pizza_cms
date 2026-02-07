import { DeliveryStatus } from "@prisma/client";
import { prisma } from "../../core/db.js";
import { NotFoundError } from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";

export async function listDeliveryOrders(status?: DeliveryStatus) {
  const where = status ? { status } : {};
  return prisma.deliveryOrder.findMany({
    where,
    include: { driver: true, creator: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getDeliveryOrder(id: string) {
  const order = await prisma.deliveryOrder.findUnique({
    where: { id },
    include: { driver: true, creator: true },
  });
  if (!order) throw new NotFoundError("DeliveryOrder", id);
  return order;
}

export async function createDeliveryOrder(
  userId: string,
  input: {
    clientName: string;
    orderDetails: string;
    orderedAt: string;
    address: string;
    driverId?: string | null;
  },
) {
  const order = await prisma.deliveryOrder.create({
    data: {
      clientName: input.clientName,
      orderDetails: input.orderDetails,
      orderedAt: new Date(input.orderedAt),
      address: input.address,
      driverId: input.driverId,
      createdBy: userId,
    },
    include: { driver: true, creator: true },
  });

  await auditService.log(userId, "CREATE", "DeliveryOrder", order.id, input);
  return order;
}

export async function updateDeliveryOrder(
  userId: string,
  id: string,
  input: {
    clientName?: string;
    orderDetails?: string;
    orderedAt?: string;
    address?: string;
    driverId?: string | null;
    status?: DeliveryStatus;
  },
) {
  const existing = await prisma.deliveryOrder.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("DeliveryOrder", id);

  const order = await prisma.deliveryOrder.update({
    where: { id },
    data: {
      ...(input.clientName !== undefined && { clientName: input.clientName }),
      ...(input.orderDetails !== undefined && { orderDetails: input.orderDetails }),
      ...(input.orderedAt !== undefined && { orderedAt: new Date(input.orderedAt) }),
      ...(input.address !== undefined && { address: input.address }),
      ...(input.driverId !== undefined && { driverId: input.driverId }),
      ...(input.status !== undefined && { status: input.status }),
    },
    include: { driver: true, creator: true },
  });

  await auditService.log(userId, "UPDATE", "DeliveryOrder", id, input);
  return order;
}

export async function deleteDeliveryOrder(userId: string, id: string) {
  const existing = await prisma.deliveryOrder.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("DeliveryOrder", id);
  await prisma.deliveryOrder.delete({ where: { id } });
  await auditService.log(userId, "DELETE", "DeliveryOrder", id);
  return true;
}

export async function updateDeliveryStatus(
  userId: string,
  id: string,
  status: DeliveryStatus,
) {
  const existing = await prisma.deliveryOrder.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("DeliveryOrder", id);

  const order = await prisma.deliveryOrder.update({
    where: { id },
    data: { status },
    include: { driver: true, creator: true },
  });

  await auditService.log(userId, "UPDATE", "DeliveryOrder", id, { status });
  return order;
}

export const deliveriesService = {
  listDeliveryOrders,
  getDeliveryOrder,
  createDeliveryOrder,
  updateDeliveryOrder,
  deleteDeliveryOrder,
  updateDeliveryStatus,
};
