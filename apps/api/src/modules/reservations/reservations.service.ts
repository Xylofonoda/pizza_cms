import { prisma } from "../../core/db.js";
import {
  NotFoundError,
  ConflictError,
} from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";

// ─── Helpers ────────────────────────────────────────────────────────

function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

async function checkOverlap(
  tableId: string,
  date: Date,
  startTime: string,
  endTime: string,
  excludeId?: string,
) {
  const existing = await prisma.reservation.findMany({
    where: {
      tableId,
      date,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });

  for (const r of existing) {
    if (timesOverlap(startTime, endTime, r.startTime, r.endTime)) {
      throw new ConflictError(
        `Table is already reserved from ${r.startTime} to ${r.endTime} on that date`,
      );
    }
  }
}

async function getTableByNumber(tableNumber: number) {
  const table = await prisma.restaurantTable.findUnique({
    where: { number: tableNumber },
  });
  if (!table) throw new NotFoundError("Table", String(tableNumber));
  return table;
}

// ─── Service ────────────────────────────────────────────────────────

export async function listReservations(date?: string) {
  const where = date ? { date: new Date(date) } : {};
  return prisma.reservation.findMany({
    where,
    include: { table: true, creator: true },
    orderBy: [{ date: "asc" }, { startTime: "asc" }],
  });
}

export async function listTables() {
  return prisma.restaurantTable.findMany({
    include: { reservations: true },
    orderBy: { number: "asc" },
  });
}

export async function getTableReservations(tableNumber: number, date: string) {
  const table = await getTableByNumber(tableNumber);
  return prisma.reservation.findMany({
    where: { tableId: table.id, date: new Date(date) },
    include: { table: true, creator: true },
    orderBy: { startTime: "asc" },
  });
}

export async function createReservation(
  userId: string,
  input: {
    tableNumber: number;
    customerName: string;
    customerPhone?: string | null;
    date: string;
    startTime: string;
    endTime: string;
    notes?: string | null;
  },
) {
  const table = await getTableByNumber(input.tableNumber);
  const dateObj = new Date(input.date);

  await checkOverlap(table.id, dateObj, input.startTime, input.endTime);

  const reservation = await prisma.reservation.create({
    data: {
      tableId: table.id,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      date: dateObj,
      startTime: input.startTime,
      endTime: input.endTime,
      notes: input.notes,
      createdBy: userId,
    },
    include: { table: true, creator: true },
  });

  await auditService.log(userId, "CREATE", "Reservation", reservation.id, input);
  return reservation;
}

export async function updateReservation(
  userId: string,
  reservationId: string,
  input: {
    customerName?: string;
    customerPhone?: string | null;
    date?: string;
    startTime?: string;
    endTime?: string;
    notes?: string | null;
  },
) {
  const existing = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });
  if (!existing) throw new NotFoundError("Reservation", reservationId);

  const newDate = input.date ? new Date(input.date) : existing.date;
  const newStart = input.startTime ?? existing.startTime;
  const newEnd = input.endTime ?? existing.endTime;

  if (input.date || input.startTime || input.endTime) {
    await checkOverlap(existing.tableId, newDate, newStart, newEnd, reservationId);
  }

  const reservation = await prisma.reservation.update({
    where: { id: reservationId },
    data: {
      ...(input.customerName !== undefined && { customerName: input.customerName }),
      ...(input.customerPhone !== undefined && { customerPhone: input.customerPhone }),
      ...(input.date && { date: newDate }),
      ...(input.startTime && { startTime: input.startTime }),
      ...(input.endTime && { endTime: input.endTime }),
      ...(input.notes !== undefined && { notes: input.notes }),
    },
    include: { table: true, creator: true },
  });

  await auditService.log(userId, "UPDATE", "Reservation", reservationId, input);
  return reservation;
}

export async function deleteReservation(userId: string, reservationId: string) {
  const existing = await prisma.reservation.findUnique({
    where: { id: reservationId },
  });
  if (!existing) throw new NotFoundError("Reservation", reservationId);

  await prisma.reservation.delete({ where: { id: reservationId } });

  await auditService.log(userId, "DELETE", "Reservation", reservationId);
  return true;
}

export const reservationsService = {
  listReservations,
  listTables,
  getTableReservations,
  createReservation,
  updateReservation,
  deleteReservation,
};
