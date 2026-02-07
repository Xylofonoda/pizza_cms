import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { Role } from "@prisma/client";
import { prisma } from "../../core/db.js";
import { config } from "../../core/config.js";
import {
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
  ValidationError,
} from "../../core/errors.js";
import { preventOwnerTargeting } from "../../policies/rbac.js";
import { addMinutes } from "date-fns";
import { auditService } from "../audit/audit.service.js";

function signToken(userId: string, role: Role): string {
  return jwt.sign({ userId, role }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

// ─── Login ──────────────────────────────────────────────────────────
export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    throw new AuthenticationError("Invalid email or password");
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new AuthenticationError("Invalid email or password");
  }

  const token = signToken(user.id, user.role);
  return { token, user };
}

// ─── Register via invite link ───────────────────────────────────────
export async function register(
  inviteToken: string,
  email: string,
  password: string,
  name: string,
  surname: string,
) {
  const invite = await prisma.inviteLink.findUnique({
    where: { token: inviteToken },
  });

  if (!invite) throw new NotFoundError("Invite link");
  if (invite.usedAt) throw new ConflictError("Invite link already used");
  if (invite.revokedAt) throw new ForbiddenError("Invite link has been revoked");
  if (new Date() > invite.expiresAt) throw new ForbiddenError("Invite link has expired");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ConflictError("Email already in use");

  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: { email, password: hashed, name, surname, role: invite.role },
    });

    await tx.inviteLink.update({
      where: { id: invite.id },
      data: { usedBy: newUser.id, usedAt: new Date() },
    });

    return newUser;
  });

  await auditService.log(user.id, "CREATE", "User", user.id, { role: invite.role });

  const token = signToken(user.id, user.role);
  return { token, user };
}

// ─── Change own password ────────────────────────────────────────────
export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("User");

  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) throw new ValidationError("Current password is incorrect");

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });

  await auditService.log(userId, "UPDATE", "User", userId, { field: "password" });
  return true;
}

// ─── Owner resets anyone's password ─────────────────────────────────
export async function resetUserPassword(
  actorId: string,
  actorRole: Role,
  targetUserId: string,
  newPassword: string,
) {
  if (actorRole !== "OWNER") {
    throw new ForbiddenError("Only the owner can reset passwords");
  }

  const target = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!target) throw new NotFoundError("User");

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: targetUserId }, data: { password: hashed } });

  await auditService.log(actorId, "UPDATE", "User", targetUserId, { field: "passwordReset" });
  return true;
}

// ─── Create invite link ─────────────────────────────────────────────
export async function createInviteLink(creatorId: string, role: Role) {
  const token = uuidv4();
  const expiresAt = addMinutes(new Date(), config.inviteLinkExpiryMinutes);

  const invite = await prisma.inviteLink.create({
    data: { token, role, createdBy: creatorId, expiresAt },
  });

  await auditService.log(creatorId, "CREATE", "InviteLink", invite.id, { role });
  return invite;
}

// ─── Revoke unused invite link ──────────────────────────────────────
export async function revokeInviteLink(actorId: string, inviteId: string) {
  const invite = await prisma.inviteLink.findUnique({ where: { id: inviteId } });
  if (!invite) throw new NotFoundError("InviteLink");
  if (invite.usedAt) throw new ConflictError("Cannot revoke an already-used invite link");
  if (invite.revokedAt) throw new ConflictError("Invite link already revoked");

  await prisma.inviteLink.update({
    where: { id: inviteId },
    data: { revokedAt: new Date() },
  });

  await auditService.log(actorId, "DELETE", "InviteLink", inviteId);
  return true;
}

// ─── Terminate employee ─────────────────────────────────────────────
export async function terminateEmployee(actorId: string, actorRole: Role, targetId: string) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new NotFoundError("User");

  preventOwnerTargeting(actorRole, target.role, "terminate");

  await prisma.user.update({ where: { id: targetId }, data: { isActive: false } });

  await auditService.log(actorId, "UPDATE", "User", targetId, { action: "terminate" });
  return true;
}

// ─── Update user role ───────────────────────────────────────────────
export async function updateUserRole(actorId: string, actorRole: Role, targetId: string, newRole: Role) {
  const target = await prisma.user.findUnique({ where: { id: targetId } });
  if (!target) throw new NotFoundError("User");

  preventOwnerTargeting(actorRole, target.role, "change the role of");

  // Manager cannot assign OWNER role
  if (actorRole === "MANAGER" && newRole === "OWNER") {
    throw new ForbiddenError("Manager cannot assign the Owner role");
  }

  const updated = await prisma.user.update({
    where: { id: targetId },
    data: { role: newRole },
  });

  await auditService.log(actorId, "UPDATE", "User", targetId, {
    oldRole: target.role,
    newRole,
  });

  return updated;
}

// ─── Get profile with computed fields ───────────────────────────────
export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("User");

  // Compute hours worked from shifts
  const shifts = await prisma.shift.findMany({
    where: { userId },
    include: { breaks: true },
  });

  let totalMinutesWorked = 0;
  let totalBreaks = 0;

  for (const shift of shifts) {
    const end = shift.punchOut ?? new Date();
    const shiftMinutes = (end.getTime() - shift.punchIn.getTime()) / 60000;
    const breakMinutes = shift.breaks.reduce((sum, b) => {
      const bEnd = b.endTime ?? new Date();
      return sum + (bEnd.getTime() - b.startTime.getTime()) / 60000;
    }, 0);
    totalMinutesWorked += shiftMinutes - breakMinutes;
    totalBreaks += shift.breaks.length;
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    surname: user.surname,
    role: user.role,
    hoursWorked: Math.round((totalMinutesWorked / 60) * 100) / 100,
    breaksTaken: totalBreaks,
    breaksAllowed: config.shift.maxBreaks,
  };
}

// ─── List all users ─────────────────────────────────────────────────
export async function listUsers() {
  return prisma.user.findMany({ orderBy: { createdAt: "asc" } });
}

// ─── List invite links ──────────────────────────────────────────────
export async function listInviteLinks() {
  return prisma.inviteLink.findMany({ orderBy: { createdAt: "desc" } });
}

export const authService = {
  login,
  register,
  changePassword,
  resetUserPassword,
  createInviteLink,
  revokeInviteLink,
  terminateEmployee,
  updateUserRole,
  getProfile,
  listUsers,
  listInviteLinks,
};
