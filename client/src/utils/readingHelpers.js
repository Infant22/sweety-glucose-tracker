export const SLOT_OPTIONS = [
  { value: "MORNING", label: "Morning (fasting)" },
  { value: "AFTER_BREAKFAST", label: "After breakfast" },
  { value: "AFTER_LUNCH", label: "After lunch" },
  { value: "AFTER_DINNER", label: "After dinner" },
];

export const SLOT_LABEL_MAP = Object.fromEntries(
  SLOT_OPTIONS.map((opt) => [opt.value, opt.label])
);

export function getTodayDateInput() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatTodayHeader() {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function formatFriendlyDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return dateStr;
  const localDate = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(localDate);
}

export function validateReadingForm({ date, slot, value }) {
  const errors = {};
  const today = getTodayDateInput();

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    errors.date = "Please choose a valid date.";
  } else if (date > today) {
    errors.date = "Date cannot be in the future.";
  }

  if (!slot || !SLOT_LABEL_MAP[slot]) {
    errors.slot = "Please choose a reading slot.";
  }

  const trimmedValue = String(value ?? "").trim();
  if (!trimmedValue) {
    errors.value = "Please enter a glucose value.";
  } else {
    const numericValue = Number(trimmedValue);
    if (!Number.isInteger(numericValue)) {
      errors.value = "Value must be a whole number between 40 and 600 mg/dl.";
    } else if (numericValue < 40 || numericValue > 600) {
      errors.value = "Value must be between 40 and 600 mg/dl.";
    }
  }

  return errors;
}

