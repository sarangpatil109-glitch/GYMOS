// ─────────────────────────────────────────────────────────────────────────────
// prisma/seed.ts — populates a fresh database with realistic demo data so a
// new install (or `npx prisma db seed`) has something to look at immediately.
// Safe to re-run: it skips seeding if members already exist.
// ─────────────────────────────────────────────────────────────────────────────

import { PrismaClient } from "../src/generated/prisma"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import { addDays, addMonths, subDays, subMonths } from "date-fns"

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./dev.db" })
const prisma = new PrismaClient({ adapter })

const PLANS = ["MONTHLY", "QUARTERLY", "YEARLY"]
const GENDERS = ["MALE", "FEMALE"]
const PAYMENT_METHODS = ["CASH", "UPI", "CARD", "BANK"]

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Krishna",
  "Ishaan", "Rohan", "Ananya", "Diya", "Priya", "Anika", "Isha", "Kavya",
  "Meera", "Riya", "Saanvi", "Tara",
]
const LAST_NAMES = [
  "Sharma", "Verma", "Gupta", "Patel", "Kumar", "Singh", "Reddy", "Nair",
  "Iyer", "Das", "Mehta", "Joshi", "Rao", "Kapoor", "Chopra",
]

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

async function main() {
  const existingMembers = await prisma.member.count()
  if (existingMembers > 0) {
    console.log(`Skipping seed — ${existingMembers} member(s) already exist.`)
    return
  }

  console.log("Seeding GymOS with demo data...")

  // ── Gym settings ──────────────────────────────────────────────────────
  await prisma.gymSetting.upsert({
    where: { id: "SINGLETON" },
    update: {},
    create: {
      id: "SINGLETON",
      gymName: "GymOS Premium",
      ownerName: "Alex Fitness",
      phone: "+91 98765 43210",
      email: "contact@gymospremium.com",
      address: "123 Elite Fitness Blvd, Muscle City",
      isDemoMode: true,
    },
  })

  // ── Members (with payments + attendance history) ─────────────────────
  const today = new Date()
  const members = []

  for (let i = 0; i < 24; i++) {
    const fullName = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`
    const plan = pick(PLANS)
    const joinDate = subDays(today, randomInt(5, 300))
    const membershipStart = joinDate
    const monthsForPlan = plan === "YEARLY" ? 12 : plan === "QUARTERLY" ? 3 : 1
    let membershipExpiry = addMonths(membershipStart, monthsForPlan)

    // Force a handful of members into "expiring soon" / "expired" states for realistic dashboards.
    if (i < 3) membershipExpiry = addDays(today, randomInt(0, 4))
    if (i === 3) membershipExpiry = subDays(today, 2)

    const planPrice = plan === "YEARLY" ? 12000 : plan === "QUARTERLY" ? 3500 : 1200
    const isFullyPaid = Math.random() > 0.25
    const amountPaid = isFullyPaid ? planPrice : Math.round(planPrice * 0.5)
    const pendingAmount = planPrice - amountPaid

    const member = await prisma.member.create({
      data: {
        fullName,
        phone: `9${randomInt(100000000, 999999999)}`,
        email: Math.random() > 0.3 ? `${fullName.toLowerCase().replace(/\s+/g, ".")}${i}@example.com` : null,
        gender: pick(GENDERS),
        dateOfBirth: subDays(today, randomInt(7000, 16000)),
        address: `${randomInt(1, 999)} Park Street, City`,
        joinDate,
        membershipPlan: plan,
        membershipStart,
        membershipExpiry,
        amountPaid,
        pendingAmount,
        paymentStatus: pendingAmount === 0 ? "PAID" : "PARTIAL",
        status: membershipExpiry < today ? "EXPIRED" : "ACTIVE",
      },
    })
    members.push(member)

    // Payment history
    await prisma.payment.create({
      data: {
        receiptNumber: `REC-${Date.now().toString().slice(-6)}-${randomInt(100, 999)}-${i}`,
        memberId: member.id,
        membershipPlan: plan,
        amount: amountPaid,
        paymentMethod: pick(PAYMENT_METHODS),
        paymentDate: joinDate,
        status: "PAID",
      },
    })

    // Attendance history — a handful of visits over the last 2 weeks.
    // Starts at 1 day ago (not 0) so it never collides with the guaranteed
    // "checked in today" records added for the first 5 members below —
    // the real check-in flow prevents two same-day visits per member, so
    // seed data must respect that invariant too.
    const visitCount = randomInt(0, 8)
    for (let v = 0; v < visitCount; v++) {
      const checkIn = subDays(today, randomInt(1, 13))
      checkIn.setHours(randomInt(6, 20), randomInt(0, 59))
      const checkOut = Math.random() > 0.2 ? new Date(checkIn.getTime() + randomInt(30, 90) * 60_000) : null
      await prisma.attendance.create({
        data: {
          memberId: member.id,
          attendanceDate: checkIn,
          checkIn,
          checkOut,
          status: "PRESENT",
        },
      })
    }
  }

  // Make sure a few members show up as "checked in today" for the live dashboard.
  for (const member of members.slice(0, 5)) {
    const checkIn = new Date()
    checkIn.setHours(randomInt(6, checkIn.getHours() || 9))
    await prisma.attendance.create({
      data: { memberId: member.id, attendanceDate: new Date(), checkIn },
    })
  }

  // Message templates seed themselves lazily on first visit to /whatsapp
  // (see seedDefaultTemplates() in src/app/actions/whatsapp.ts) — no need to
  // duplicate that here.

  // ── License ─────────────────────────────────────────────────────────────
  // The Master Software always runs fully unlocked (see forceDisableDemo in
  // shared/src/providers/demo-provider.tsx) regardless of this row's value,
  // but it's seeded as ACTIVATED rather than DEMO for consistency — Master
  // is the owner's own copy, never a customer trial.
  await prisma.license.upsert({
    where: { id: "SINGLETON" },
    update: {},
    create: { id: "SINGLETON", status: "ACTIVATED", currentVersion: "1.0.0", licenseType: "LIFETIME" },
  })

  // ── Admin SaaS settings ─────────────────────────────────────────────────
  await prisma.adminSetting.upsert({
    where: { id: "SINGLETON" },
    update: {},
    create: {},
  })

  console.log(`Seeded ${members.length} members with payments and attendance history.`)
}

main()
  .catch((error) => {
    console.error("Seed failed:", error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
