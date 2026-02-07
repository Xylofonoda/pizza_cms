import { DayOfWeek, MenuItemType } from "@prisma/client";
import { prisma } from "../../core/db.js";
import { NotFoundError } from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";

export async function getWeeklyMenu(weekStart: string) {
  return prisma.dailyMenu.findMany({
    where: { weekStart: new Date(weekStart) },
    include: { items: { orderBy: { position: "asc" } } },
    orderBy: { dayOfWeek: "asc" },
  });
}

export async function getDailyMenu(dayOfWeek: DayOfWeek, weekStart: string) {
  return prisma.dailyMenu.findUnique({
    where: { dayOfWeek_weekStart: { dayOfWeek, weekStart: new Date(weekStart) } },
    include: { items: { orderBy: { position: "asc" } } },
  });
}

export async function upsertDailyMenu(
  userId: string,
  dayOfWeek: DayOfWeek,
  weekStart: string,
  items: { type: MenuItemType; name: string; position?: number }[],
) {
  const weekDate = new Date(weekStart);

  // Delete existing menu + items for that day/week, then recreate
  const existing = await prisma.dailyMenu.findUnique({
    where: { dayOfWeek_weekStart: { dayOfWeek, weekStart: weekDate } },
  });

  if (existing) {
    await prisma.dailyMenuItem.deleteMany({ where: { dailyMenuId: existing.id } });
    await prisma.dailyMenu.delete({ where: { id: existing.id } });
  }

  const menu = await prisma.dailyMenu.create({
    data: {
      dayOfWeek,
      weekStart: weekDate,
      items: {
        create: items.map((item, idx) => ({
          type: item.type,
          name: item.name,
          position: item.position ?? idx,
        })),
      },
    },
    include: { items: { orderBy: { position: "asc" } } },
  });

  await auditService.log(userId, existing ? "UPDATE" : "CREATE", "DailyMenu", menu.id, {
    dayOfWeek,
    weekStart,
    itemCount: items.length,
  });

  return menu;
}

export async function updateDailyMenuItem(
  userId: string,
  id: string,
  input: { name?: string; isCrossedOut?: boolean },
) {
  const existing = await prisma.dailyMenuItem.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("DailyMenuItem", id);

  const item = await prisma.dailyMenuItem.update({
    where: { id },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.isCrossedOut !== undefined && { isCrossedOut: input.isCrossedOut }),
    },
  });

  await auditService.log(userId, "UPDATE", "DailyMenuItem", id, input);
  return item;
}

export async function deleteDailyMenu(userId: string, id: string) {
  const existing = await prisma.dailyMenu.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("DailyMenu", id);

  await prisma.dailyMenu.delete({ where: { id } });
  await auditService.log(userId, "DELETE", "DailyMenu", id);
  return true;
}

/** Called by cron at midnight CET — un-cross all items for the current week */
export async function dailyReset() {
  await prisma.dailyMenuItem.updateMany({
    data: { isCrossedOut: false },
  });
}

export const dailyMenuService = {
  getWeeklyMenu,
  getDailyMenu,
  upsertDailyMenu,
  updateDailyMenuItem,
  deleteDailyMenu,
  dailyReset,
};
