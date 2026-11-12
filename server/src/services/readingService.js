import prisma from "../lib/prisma.js";
import { AppError } from "./authService.js";
import { SLOT_LABELS, formatDateOnly } from "../utils/readingValidation.js";

const MAX_READINGS_PER_DAY = 4;

export async function createReading({ userId, parsedDate, slot, value }) {
  const dailyCount = await prisma.glucoseReading.count({
    where: {
      userId,
      date: parsedDate,
    },
  });

  if (dailyCount >= MAX_READINGS_PER_DAY) {
    throw new AppError("You can add only 4 readings per day.", 400);
  }

  const existingSlot = await prisma.glucoseReading.findUnique({
    where: {
      userId_date_slot: {
        userId,
        date: parsedDate,
        slot,
      },
    },
    select: { id: true },
  });

  if (existingSlot) {
    throw new AppError(
      `You already have an ${SLOT_LABELS[slot]} reading for this date.`,
      409
    );
  }

  try {
    const reading = await prisma.glucoseReading.create({
      data: {
        userId,
        date: parsedDate,
        slot,
        value,
      },
      select: {
        id: true,
        date: true,
        slot: true,
        value: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      ...reading,
      date: formatDateOnly(reading.date),
    };
  } catch (error) {
    if (error?.code === "P2002") {
      throw new AppError(
        `You already have an ${SLOT_LABELS[slot]} reading for this date.`,
        409
      );
    }
    if (error?.code === "P2003") {
      throw new AppError("Authentication required.", 401);
    }
    throw error;
  }
}

export async function getReadingsForUser(userId) {
  const readings = await prisma.glucoseReading.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      date: true,
      slot: true,
      value: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return readings.map((reading) => ({
    ...reading,
    date: formatDateOnly(reading.date),
  }));
}

export async function updateReading({ id, userId, parsedDate, slot, value }) {
  const existing = await prisma.glucoseReading.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!existing || existing.userId !== userId) {
    throw new AppError("Reading not found.", 404);
  }

  const dailyCountExcludingSelf = await prisma.glucoseReading.count({
    where: {
      userId,
      date: parsedDate,
      id: { not: id },
    },
  });

  if (dailyCountExcludingSelf >= MAX_READINGS_PER_DAY) {
    throw new AppError("You can add only 4 readings per day.", 400);
  }

  const duplicateSlot = await prisma.glucoseReading.findFirst({
    where: {
      userId,
      date: parsedDate,
      slot,
      id: { not: id },
    },
    select: { id: true },
  });

  if (duplicateSlot) {
    throw new AppError(
      `You already have an ${SLOT_LABELS[slot]} reading for this date.`,
      409
    );
  }

  try {
    const updated = await prisma.glucoseReading.update({
      where: { id },
      data: {
        date: parsedDate,
        slot,
        value,
      },
      select: {
        id: true,
        date: true,
        slot: true,
        value: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      ...updated,
      date: formatDateOnly(updated.date),
    };
  } catch (error) {
    if (error?.code === "P2002") {
      throw new AppError(
        `You already have an ${SLOT_LABELS[slot]} reading for this date.`,
        409
      );
    }
    throw error;
  }
}

export async function deleteReading({ id, userId }) {
  const existing = await prisma.glucoseReading.findUnique({
    where: { id },
    select: { id: true, userId: true },
  });

  if (!existing || existing.userId !== userId) {
    throw new AppError("Reading not found.", 404);
  }

  await prisma.glucoseReading.delete({
    where: { id },
  });

  return { id: existing.id };
}

