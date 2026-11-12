export const VALID_SLOTS = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

export const SLOT_LABELS = {
  MORNING: "Morning (fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateOnly(dateStr) {
  if (typeof dateStr !== "string" || !DATE_REGEX.test(dateStr)) {
    return null;
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }

  return parsed;
}

export function formatDateOnly(dateObj) {
  return dateObj.toISOString().slice(0, 10);
}

export function validateCreateReadingInput(body) {
  const { date, slot, value } = body ?? {};

  if (typeof date !== "string" || date.trim().length === 0) {
    return { error: "Date is required." };
  }

  const normalizedDate = date.trim();
  const parsedDate = parseDateOnly(normalizedDate);
  if (!parsedDate) {
    return { error: "Date must be a valid date in YYYY-MM-DD format." };
  }

  if (normalizedDate > getTodayDateString()) {
    return { error: "Date cannot be in the future." };
  }

  if (typeof slot !== "string" || !VALID_SLOTS.includes(slot)) {
    return {
      error: `Slot must be one of: ${VALID_SLOTS.join(", ")}.`,
    };
  }

  if (value === undefined || value === null || value === "") {
    return { error: "Please enter a glucose value." };
  }

  if (typeof value !== "number" || !Number.isInteger(value)) {
    return { error: "Value must be a whole number between 40 and 600 mg/dl." };
  }

  if (value < 40 || value > 600) {
    return { error: "Value must be between 40 and 600 mg/dl." };
  }

  return {
    data: {
      dateString: normalizedDate,
      parsedDate,
      slot,
      value,
    },
  };
}

