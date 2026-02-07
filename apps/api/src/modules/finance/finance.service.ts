import ExcelJS from "exceljs";
import path from "path";
import fs from "fs";
import { prisma } from "../../core/db.js";
import { NotFoundError } from "../../core/errors.js";
import { auditService } from "../audit/audit.service.js";
import { v4 as uuidv4 } from "uuid";

const EXPORT_DIR = path.resolve("exports");

function ensureExportDir() {
  if (!fs.existsSync(EXPORT_DIR)) {
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
  }
}

function dateFilter(from?: string, to?: string) {
  const filter: any = {};
  if (from) filter.gte = new Date(from);
  if (to) filter.lte = new Date(to);
  return Object.keys(filter).length ? { createdAt: filter } : {};
}

// ─── Spendings ──────────────────────────────────────────────────────

export async function listSpendings(from?: string, to?: string) {
  return prisma.spending.findMany({
    where: dateFilter(from, to),
    include: { creator: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createSpending(userId: string, note: string, price: number) {
  const spending = await prisma.spending.create({
    data: { note, price, createdBy: userId },
    include: { creator: true },
  });
  await auditService.log(userId, "CREATE", "Spending", spending.id, { note, price });
  return spending;
}

export async function deleteSpending(userId: string, id: string) {
  const existing = await prisma.spending.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("Spending", id);
  await prisma.spending.delete({ where: { id } });
  await auditService.log(userId, "DELETE", "Spending", id);
  return true;
}

// ─── Earnings ───────────────────────────────────────────────────────

export async function listEarnings(from?: string, to?: string) {
  return prisma.earning.findMany({
    where: dateFilter(from, to),
    include: { creator: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function createEarning(userId: string, note: string, amount: number, date: string) {
  const earning = await prisma.earning.create({
    data: { note, amount, date: new Date(date), createdBy: userId },
    include: { creator: true },
  });
  await auditService.log(userId, "CREATE", "Earning", earning.id, { note, amount, date });
  return earning;
}

export async function deleteEarning(userId: string, id: string) {
  const existing = await prisma.earning.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError("Earning", id);
  await prisma.earning.delete({ where: { id } });
  await auditService.log(userId, "DELETE", "Earning", id);
  return true;
}

// ─── Excel export ───────────────────────────────────────────────────

export async function exportSpendings(from?: string, to?: string): Promise<string> {
  ensureExportDir();
  const rows = await listSpendings(from, to);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Spendings");
  sheet.columns = [
    { header: "Note", key: "note", width: 40 },
    { header: "Price", key: "price", width: 15 },
    { header: "Created At", key: "createdAt", width: 25 },
  ];

  for (const r of rows) {
    sheet.addRow({ note: r.note, price: r.price, createdAt: r.createdAt.toISOString() });
  }

  const filename = `spendings-${uuidv4()}.xlsx`;
  const filepath = path.join(EXPORT_DIR, filename);
  await workbook.xlsx.writeFile(filepath);

  return `/exports/${filename}`;
}

export async function exportEarnings(from?: string, to?: string): Promise<string> {
  ensureExportDir();
  const rows = await listEarnings(from, to);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Earnings");
  sheet.columns = [
    { header: "Note", key: "note", width: 40 },
    { header: "Amount", key: "amount", width: 15 },
    { header: "Date", key: "date", width: 15 },
    { header: "Created At", key: "createdAt", width: 25 },
  ];

  for (const r of rows) {
    sheet.addRow({
      note: r.note,
      amount: r.amount,
      date: r.date.toISOString().slice(0, 10),
      createdAt: r.createdAt.toISOString(),
    });
  }

  const filename = `earnings-${uuidv4()}.xlsx`;
  const filepath = path.join(EXPORT_DIR, filename);
  await workbook.xlsx.writeFile(filepath);

  return `/exports/${filename}`;
}

export const financeService = {
  listSpendings,
  createSpending,
  deleteSpending,
  listEarnings,
  createEarning,
  deleteEarning,
  exportSpendings,
  exportEarnings,
};
