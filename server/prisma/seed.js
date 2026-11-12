import bcrypt from "bcrypt";
import prisma from "../src/lib/prisma.js";
import { parseDateOnly } from "../src/utils/readingValidation.js";

const SALT_ROUNDS = 10;

const DEMO_USER = {
  name: "Sweety Demo",
  email: "demo@sweety.com",
  password: "SweetyDemo123",
};

function formatCalendarDate(year, month, day) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getRelativeDateString(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return formatCalendarDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

function getPreviousMonthDateString(dayOfMonth) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const maxDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();
  const safeDay = Math.min(dayOfMonth, maxDay);
  return formatCalendarDate(prevYear, prevMonth, safeDay);
}

function buildSampleReadings() {
  const today = getRelativeDateString(0);
  const yesterday = getRelativeDateString(1);
  const twoDaysAgo = getRelativeDateString(2);
  const fourDaysAgo = getRelativeDateString(4);

  const prevMonthEarly = getPreviousMonthDateString(5);
  const prevMonthMid = getPreviousMonthDateString(14);
  const prevMonthLate = getPreviousMonthDateString(24);

  return [
    // Today (3 readings so a 4th can still be added live during testing/demo)
    { date: today, slot: "MORNING", value: 94 },
    { date: today, slot: "AFTER_BREAKFAST", value: 132 },
    { date: today, slot: "AFTER_LUNCH", value: 141 },

    // Yesterday (full 4 readings)
    { date: yesterday, slot: "MORNING", value: 91 },
    { date: yesterday, slot: "AFTER_BREAKFAST", value: 128 },
    { date: yesterday, slot: "AFTER_LUNCH", value: 138 },
    { date: yesterday, slot: "AFTER_DINNER", value: 124 },

    // 2 days ago
    { date: twoDaysAgo, slot: "MORNING", value: 98 },
    { date: twoDaysAgo, slot: "AFTER_LUNCH", value: 149 },
    { date: twoDaysAgo, slot: "AFTER_DINNER", value: 121 },

    // 4 days ago
    { date: fourDaysAgo, slot: "MORNING", value: 89 },
    { date: fourDaysAgo, slot: "AFTER_BREAKFAST", value: 125 },
    { date: fourDaysAgo, slot: "AFTER_DINNER", value: 118 },

    // Previous calendar month (for Previous Month report)
    { date: prevMonthEarly, slot: "MORNING", value: 96 },
    { date: prevMonthEarly, slot: "AFTER_LUNCH", value: 146 },
    { date: prevMonthMid, slot: "MORNING", value: 92 },
    { date: prevMonthMid, slot: "AFTER_BREAKFAST", value: 135 },
    { date: prevMonthMid, slot: "AFTER_DINNER", value: 129 },
    { date: prevMonthLate, slot: "MORNING", value: 90 },
    { date: prevMonthLate, slot: "AFTER_LUNCH", value: 142 },
  ];
}

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_USER.password, SALT_ROUNDS);

  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: {
      name: DEMO_USER.name,
      passwordHash,
    },
    create: {
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const sampleReadings = buildSampleReadings();
  let seededCount = 0;

  for (const item of sampleReadings) {
    const parsedDate = parseDateOnly(item.date);
    if (!parsedDate) {
      throw new Error(`Invalid seed date generated: ${item.date}`);
    }

    await prisma.glucoseReading.upsert({
      where: {
        userId_date_slot: {
          userId: demoUser.id,
          date: parsedDate,
          slot: item.slot,
        },
      },
      update: {
        value: item.value,
      },
      create: {
        userId: demoUser.id,
        date: parsedDate,
        slot: item.slot,
        value: item.value,
      },
    });
    seededCount += 1;
  }

  console.log(
    `Seed complete: demo user "${demoUser.email}" ready with ${seededCount} sample readings.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error?.message || error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

