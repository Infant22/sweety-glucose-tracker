import prisma from "../lib/prisma.js";
import {
  VALID_SLOTS,
  formatDateOnly,
  getTodayDateString,
  parseDateOnly,
} from "../utils/readingValidation.js";

const SLOT_ORDER = Object.fromEntries(
  VALID_SLOTS.map((slot, index) => [slot, index])
);

export const VALID_REPORT_PERIODS = [
  "daily",
  "month-to-date",
  "previous-month",
];

export function resolveReportDateRange(period, dateParam) {
  const todayStr = getTodayDateString();

  if (period === "daily") {
    const targetDateStr = dateParam ? dateParam.trim() : todayStr;
    const parsed = parseDateOnly(targetDateStr);
    if (!parsed) {
      return { error: "Date must be a valid date in YYYY-MM-DD format." };
    }
    return {
      startDateStr: targetDateStr,
      endDateStr: targetDateStr,
      startDate: parsed,
      endDate: parsed,
    };
  }

  const [year, month] = todayStr.split("-").map(Number);

  if (period === "month-to-date") {
    const startDateStr = `${year}-${String(month).padStart(2, "0")}-01`;
    return {
      startDateStr,
      endDateStr: todayStr,
      startDate: parseDateOnly(startDateStr),
      endDate: parseDateOnly(todayStr),
    };
  }

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const lastDay = new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate();
  const prevMonthStr = String(prevMonth).padStart(2, "0");

  const startDateStr = `${prevYear}-${prevMonthStr}-01`;
  const endDateStr = `${prevYear}-${prevMonthStr}-${String(lastDay).padStart(2, "0")}`;

  return {
    startDateStr,
    endDateStr,
    startDate: parseDateOnly(startDateStr),
    endDate: parseDateOnly(endDateStr),
  };
}

export async function getReportForUser({ userId, period, dateParam }) {
  const range = resolveReportDateRange(period, dateParam);
  if (range.error) {
    return { error: range.error };
  }

  const rows = await prisma.glucoseReading.findMany({
    where: {
      userId,
      date: {
        gte: range.startDate,
        lte: range.endDate,
      },
    },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      date: true,
      slot: true,
      value: true,
    },
  });

  const readings = rows
    .map((row) => ({
      id: row.id,
      date: formatDateOnly(row.date),
      slot: row.slot,
      value: row.value,
    }))
    .sort((a, b) => {
      if (a.date !== b.date) {
        return a.date.localeCompare(b.date);
      }
      return (SLOT_ORDER[a.slot] ?? 99) - (SLOT_ORDER[b.slot] ?? 99);
    });

  if (readings.length === 0) {
    return {
      report: {
        period,
        startDate: range.startDateStr,
        endDate: range.endDateStr,
        summary: {
          highest: null,
          lowest: null,
          average: null,
          count: 0,
        },
        readings: [],
      },
    };
  }

  let highest = readings[0].value;
  let lowest = readings[0].value;
  let sum = 0;

  for (const r of readings) {
    if (r.value > highest) highest = r.value;
    if (r.value < lowest) lowest = r.value;
    sum += r.value;
  }

  const average = Math.round((sum / readings.length) * 10) / 10;

  return {
    report: {
      period,
      startDate: range.startDateStr,
      endDate: range.endDateStr,
      summary: {
        highest,
        lowest,
        average,
        count: readings.length,
      },
      readings,
    },
  };
}

