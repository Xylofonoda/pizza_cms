import { prisma } from "../../core/db.js";
import { config } from "../../core/config.js";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";
import { startOfDay } from "date-fns";
import { toZonedTime } from "date-fns-tz";

function nowCET() {
  return toZonedTime(new Date(), config.restaurant.timezone);
}

function todayCET() {
  return startOfDay(nowCET());
}

// ─── Punch in ───────────────────────────────────────────────────────
export async function punchIn(userId: string) {
  const today = todayCET();

  const existing = await prisma.shift.findFirst({
    where: { userId, date: today, punchOut: null },
  });
  if (existing) throw new ConflictError("You are already punched in");

  const shift = await prisma.shift.create({
    data: { userId, punchIn: new Date(), date: today },
    include: { user: true, breaks: true },
  });

  await auditService.log(userId, "CREATE", "Shift", shift.id);
  return shift;
}

// ─── Punch out ──────────────────────────────────────────────────────
export async function punchOut(userId: string) {
  const today = todayCET();

  const shift = await prisma.shift.findFirst({
    where: { userId, date: today, punchOut: null },
    include: { breaks: true },
  });
  if (!shift) throw new NotFoundError("Active shift");

  // End any open break
  const openBreak = shift.breaks.find((b) => !b.endTime);
  if (openBreak) {
    await prisma.break.update({
      where: { id: openBreak.id },
      data: { endTime: new Date() },
    });
  }

  // Delete all breaks for this shift (day is over)
  await prisma.break.deleteMany({
    where: { shiftId: shift.id },
  });

  const updated = await prisma.shift.update({
    where: { id: shift.id },
    data: { punchOut: new Date() },
    include: { user: true, breaks: true },
  });

  await auditService.log(userId, "UPDATE", "Shift", shift.id, { action: "punchOut" });
  return updated;
}

// ─── Start break ────────────────────────────────────────────────────
export async function startBreak(userId: string, isLunch: boolean) {
  const today = todayCET();

  const shift = await prisma.shift.findFirst({
    where: { userId, date: today, punchOut: null },
    include: { breaks: true },
  });
  if (!shift) throw new NotFoundError("Active shift — punch in first");

  // Check for open break
  const openBreak = shift.breaks.find((b) => !b.endTime);
  if (openBreak) throw new ConflictError("You already have an active break");

  // Check break limit
  if (shift.breaks.length >= config.shift.maxBreaks) {
    throw new ValidationError(
      `Maximum ${config.shift.maxBreaks} breaks per shift reached`,
    );
  }

  const brk = await prisma.break.create({
    data: { shiftId: shift.id, userId, startTime: new Date(), isLunch },
    include: { user: true },
  });

  await auditService.log(userId, "CREATE", "Break", brk.id, { isLunch });
  return brk;
}

// ─── End break ──────────────────────────────────────────────────────
export async function endBreak(userId: string) {
  const today = todayCET();

  const shift = await prisma.shift.findFirst({
    where: { userId, date: today, punchOut: null },
    include: { breaks: true },
  });
  if (!shift) throw new NotFoundError("Active shift");

  const openBreak = shift.breaks.find((b) => !b.endTime);
  if (!openBreak) throw new NotFoundError("Active break");

  const now = new Date();
  const durationMin =
    (now.getTime() - openBreak.startTime.getTime()) / 60000;
  const maxMin = openBreak.isLunch
    ? config.shift.lunchBreakMinutes
    : config.shift.breakMaxMinutes;

  // Allow ending even if over limit — the tracker will show the overage

  const updated = await prisma.break.update({
    where: { id: openBreak.id },
    data: { endTime: now },
    include: { user: true },
  });

  await auditService.log(userId, "UPDATE", "Break", openBreak.id, {
    duration: Math.round(durationMin),
    maxAllowed: maxMin,
  });

  return updated;
}

// ─── On duty employees ──────────────────────────────────────────────
export async function getOnDutyEmployees() {
  const today = todayCET();

  const activeShifts = await prisma.shift.findMany({
    where: { date: today, punchOut: null },
    include: { user: true, breaks: true },
  });

  return activeShifts.map((shift) => ({ user: shift.user, shift }));
}

// ─── Current shift for a user ───────────────────────────────────────
export async function getCurrentShift(userId: string) {
  const today = todayCET();
  return prisma.shift.findFirst({
    where: { userId, date: today, punchOut: null },
    include: { user: true, breaks: true },
  });
}

// ─── Employee tracker ───────────────────────────────────────────────
export async function getEmployeeTracker() {
  const users = await prisma.user.findMany({
    where: { isActive: true },
    include: {
      shifts: { include: { breaks: true }, orderBy: { date: "desc" } },
    },
  });

  return users.map((user) => {
    let totalMinutes = 0;
    let totalBreaks = 0;

    for (const shift of user.shifts) {
      const end = shift.punchOut ?? new Date();
      const shiftMin = (end.getTime() - shift.punchIn.getTime()) / 60000;
      const breakMin = shift.breaks.reduce((sum, b) => {
        const bEnd = b.endTime ?? new Date();
        return sum + (bEnd.getTime() - b.startTime.getTime()) / 60000;
      }, 0);
      totalMinutes += shiftMin - breakMin;
      totalBreaks += shift.breaks.length;
    }

    return {
      user,
      totalHoursWorked: Math.round((totalMinutes / 60) * 100) / 100,
      totalBreaksTaken: totalBreaks,
      shifts: user.shifts,
    };
  });
}

export const staffService = {
  punchIn,
  punchOut,
  startBreak,
  endBreak,
  getOnDutyEmployees,
  getCurrentShift,
  getEmployeeTracker,
};
