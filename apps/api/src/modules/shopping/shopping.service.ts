import { prisma } from "../../core/db.js";
import { NotFoundError } from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";

export async function listShoppingItems() {
  return prisma.shoppingItem.findMany({ orderBy: { createdAt: "asc" }, include: { creator: true } });
}

export async function createShoppingItem(userId: string, name: string) {
  const item = await prisma.shoppingItem.create({
    data: { name, createdBy: userId },
    include: { creator: true },
  });
  await auditService.log(userId, "CREATE", "ShoppingItem", item.id, { name });
  return item;
}

export async function updateShoppingItem(
  userId: string,
  id: string,
  input: { name?: string; isChecked?: boolean },
) {
  const existing = await prisma.shoppingItem.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("ShoppingItem", id);

  const item = await prisma.shoppingItem.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.isChecked !== undefined && { isChecked: input.isChecked }),
    },
    include: { creator: true },
  });

  await auditService.log(userId, "UPDATE", "ShoppingItem", id, input);
  return item;
}

export async function deleteShoppingItem(userId: string, id: string) {
  const existing = await prisma.shoppingItem.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("ShoppingItem", id);

  await prisma.shoppingItem.delete({ where: { id } });
  await auditService.log(userId, "DELETE", "ShoppingItem", id);
  return true;
}

export async function resetShoppingItem(userId: string, id: string) {
  const existing = await prisma.shoppingItem.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("ShoppingItem", id);

  const item = await prisma.shoppingItem.update({
    where: { id },
    data: { isChecked: false, lastResetAt: new Date() },
    include: { creator: true },
  });

  await auditService.log(userId, "UPDATE", "ShoppingItem", id, { action: "reset" });
  return item;
}

export async function resetAllShoppingItems(userId: string) {
  await prisma.shoppingItem.updateMany({
    data: { isChecked: false, lastResetAt: new Date() },
  });
  await auditService.log(userId, "UPDATE", "ShoppingItem", "ALL", { action: "resetAll" });
  return true;
}

/** Called by the cron job at midnight CET */
export async function dailyReset() {
  await prisma.shoppingItem.updateMany({
    data: { isChecked: false, lastResetAt: new Date() },
  });
}

export const shoppingService = {
  listShoppingItems,
  createShoppingItem,
  updateShoppingItem,
  deleteShoppingItem,
  resetShoppingItem,
  resetAllShoppingItems,
  dailyReset,
};
