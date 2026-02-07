import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function seed() {
  console.log("🌱 Seeding database...");

  // ── 1. Create 15 restaurant tables ────────────────────────────
  for (let i = 1; i <= 15; i++) {
    await prisma.restaurantTable.upsert({
      where: { number: i },
      update: {},
      create: { number: i, label: `Table ${i}` },
    });
  }
  console.log("  ✅ 15 restaurant tables created");

  // ── 2. Create owner account (admin/admin) ─────────────────────
  const ownerPassword = await bcrypt.hash("admin", 12);
  const owner = await prisma.user.upsert({
    where: { email: "admin@pizza.local" },
    update: {},
    create: {
      email: "admin@pizza.local",
      name: "Admin",
      surname: "Owner",
      password: ownerPassword,
      role: Role.OWNER,
    },
  });
  console.log(`  ✅ Owner account: admin@pizza.local / admin`);

  // ── 3. Create sample employees for development ────────────────
  const managerPw = await bcrypt.hash("manager123", 12);
  await prisma.user.upsert({
    where: { email: "manager@pizza.local" },
    update: {},
    create: {
      email: "manager@pizza.local",
      name: "Jane",
      surname: "Manager",
      password: managerPw,
      role: Role.MANAGER,
    },
  });
  console.log("  ✅ Manager account: manager@pizza.local / manager123");

  const driverPw = await bcrypt.hash("driver123", 12);
  await prisma.user.upsert({
    where: { email: "driver@pizza.local" },
    update: {},
    create: {
      email: "driver@pizza.local",
      name: "Tom",
      surname: "Driver",
      password: driverPw,
      role: Role.DRIVER,
    },
  });
  console.log("  ✅ Driver account: driver@pizza.local / driver123");

  const workerPw = await bcrypt.hash("worker123", 12);
  await prisma.user.upsert({
    where: { email: "worker@pizza.local" },
    update: {},
    create: {
      email: "worker@pizza.local",
      name: "Anna",
      surname: "Worker",
      password: workerPw,
      role: Role.WORKER,
    },
  });
  console.log("  ✅ Worker account: worker@pizza.local / worker123");

  // ── 4. Sample shopping items ──────────────────────────────────
  const shoppingItems = [
    "Mozzarella (5 kg)",
    "Tomato sauce (10 L)",
    "Pizza dough flour (25 kg)",
    "Pepperoni (3 kg)",
    "Olive oil (5 L)",
    "Fresh basil (500 g)",
    "Mushrooms (2 kg)",
    "Ham (3 kg)",
    "Onions (5 kg)",
    "Bell peppers (3 kg)",
  ];

  for (const name of shoppingItems) {
    await prisma.shoppingItem.create({
      data: { name, createdBy: owner.id },
    });
  }
  console.log("  ✅ 10 sample shopping items created");

  console.log("\n🎉 Seed complete!");
}

seed()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
