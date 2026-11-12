import { useEffect, useState } from "react";
import { api } from "../utils/api";
import {
  SLOT_OPTIONS,
  getTodayDateInput,
  validateReadingForm,
} from "../utils/readingHelpers";

export default function ReadingFormModal({
  isOpen,
  initialReading = null,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(initialReading);
  const [date, setDate] = useState(() =>
    initialReading ? initialReading.date : getTodayDateInput()
  );
  const [slot, setSlot] = useState(() =>
    initialReading ? initialReading.slot : "MORNING"
  );
  const [value, setValue] = useState(() =>
    initialReading ? String(initialReading.value) : ""
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    const errors = validateReadingForm({ date, slot, value });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const payload = {
      date,
      slot,
      value: Number(String(value).trim()),
    };

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await api.put(`/api/readings/${initialReading.id}`, payload);
      } else {
        await api.post("/api/readings", payload);
      }
      onSuccess();
    } catch (error) {
      setSubmitError(
        error.message || "Unable to save this reading. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-white p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="reading-modal-title"
              className="font-serif text-2xl font-normal text-ink"
            >
              {isEditing ? "Edit reading" : "Log a reading"}
            </h2>
            <p className="text-sm text-muted">
              {isEditing
                ? "Update the date, meal slot, or glucose value."
                : "Record up to four readings per day (40–600 mg/dL)."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close dialog"
            className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-cream-soft hover:text-ink focus:outline-none focus:ring-2 focus:ring-forest/30"
          >
            Close
          </button>
        </div>

        {submitError ? (
          <div
            role="alert"
            className="rounded-xl border border-[#f2c9c2] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b44332]"
          >
            {submitError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="reading-date"
              className="block text-sm font-medium text-ink mb-1.5"
            >
              Date
            </label>
            <input
              id="reading-date"
              name="date"
              type="date"
              max={getTodayDateInput()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (fieldErrors.date) {
                  setFieldErrors((prev) => ({ ...prev, date: "" }));
                }
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.date)}
              aria-describedby={fieldErrors.date ? "reading-date-error" : undefined}
              className={`w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
                fieldErrors.date
                  ? "border-[#b44332] focus:border-[#b44332]"
                  : "border-hairline focus:border-forest"
              }`}
            />
            {fieldErrors.date ? (
              <p
                id="reading-date-error"
                className="mt-1.5 text-xs text-[#b44332]"
                role="alert"
              >
                {fieldErrors.date}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="reading-slot"
              className="block text-sm font-medium text-ink mb-1.5"
            >
              Time slot
            </label>
            <select
              id="reading-slot"
              name="slot"
              value={slot}
              onChange={(e) => {
                setSlot(e.target.value);
                if (fieldErrors.slot) {
                  setFieldErrors((prev) => ({ ...prev, slot: "" }));
                }
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.slot)}
              aria-describedby={fieldErrors.slot ? "reading-slot-error" : undefined}
              className={`w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 text-sm text-ink transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
                fieldErrors.slot
                  ? "border-[#b44332] focus:border-[#b44332]"
                  : "border-hairline focus:border-forest"
              }`}
            >
              {SLOT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            {fieldErrors.slot ? (
              <p
                id="reading-slot-error"
                className="mt-1.5 text-xs text-[#b44332]"
                role="alert"
              >
                {fieldErrors.slot}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="reading-value"
              className="block text-sm font-medium text-ink mb-1.5"
            >
              Glucose value (mg/dL)
            </label>
            <div className="relative">
              <input
                id="reading-value"
                name="value"
                type="number"
                inputMode="numeric"
                min="40"
                max="600"
                step="1"
                placeholder="e.g. 112"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (fieldErrors.value) {
                    setFieldErrors((prev) => ({ ...prev, value: "" }));
                  }
                }}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.value)}
                aria-describedby={
                  fieldErrors.value ? "reading-value-error" : undefined
                }
                className={`w-full rounded-xl border bg-cream/40 px-3.5 py-2.5 pr-16 text-sm text-ink placeholder:text-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
                  fieldErrors.value
                    ? "border-[#b44332] focus:border-[#b44332]"
                    : "border-hairline focus:border-forest"
                }`}
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">
                mg/dL
              </span>
            </div>
            {fieldErrors.value ? (
              <p
                id="reading-value-error"
                className="mt-1.5 text-xs text-[#b44332]"
                role="alert"
              >
                {fieldErrors.value}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-hairline bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-cream-soft focus:outline-none focus:ring-2 focus:ring-forest/30"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-dark focus:outline-none focus:ring-2 focus:ring-forest/40 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Save reading"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

