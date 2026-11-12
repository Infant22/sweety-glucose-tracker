import { useState } from "react";
import { SLOT_LABEL_MAP, formatFriendlyDate } from "../utils/readingHelpers";

export default function ReadingsList({
  readings,
  onEdit,
  onDelete,
  deletingId,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  return (
    <div className="rounded-2xl border border-hairline bg-white overflow-hidden">
      <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-3.5 border-b border-hairline bg-cream-soft/60 text-xs font-medium uppercase tracking-wider text-muted">
        <div className="sm:col-span-3">Date</div>
        <div className="sm:col-span-4">Time slot</div>
        <div className="sm:col-span-2">Glucose</div>
        <div className="sm:col-span-3 text-right">Actions</div>
      </div>

      <ul className="divide-y divide-hairline">
        {readings.map((reading) => {
          const slotLabel = SLOT_LABEL_MAP[reading.slot] || reading.slot;
          const dateLabel = formatFriendlyDate(reading.date);
          const isConfirming = confirmDeleteId === reading.id;
          const isDeleting = deletingId === reading.id;
          const isElevated = reading.value > 140 || reading.value < 70;

          return (
            <li
              key={reading.id}
              className="px-5 py-4 sm:px-6 transition-colors hover:bg-cream/50"
            >
              <div className="flex flex-col gap-3 sm:grid sm:grid-cols-12 sm:items-center sm:gap-4">
                <div className="sm:col-span-3 text-sm font-medium text-ink">
                  {dateLabel}
                </div>

                <div className="sm:col-span-4 text-sm text-muted">
                  {slotLabel}
                </div>

                <div className="sm:col-span-2 flex items-center gap-2">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      isElevated ? "bg-coral" : "bg-forest"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="text-base font-medium text-ink tabular-nums">
                    {reading.value}
                  </span>
                  <span className="text-xs text-muted">mg/dL</span>
                </div>

                <div className="sm:col-span-3 flex items-center sm:justify-end gap-2">
                  {isConfirming ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted">Delete?</span>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          setConfirmDeleteId(null);
                          onDelete(reading.id);
                        }}
                        className="rounded-lg bg-[#b44332] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#993627] focus:outline-none focus:ring-2 focus:ring-[#b44332]/40 disabled:opacity-60"
                      >
                        {isDeleting ? "Deleting..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-hairline px-2.5 py-1 text-xs font-medium text-muted hover:text-ink focus:outline-none focus:ring-2 focus:ring-forest/30"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(reading)}
                        aria-label={`Edit ${slotLabel} reading on ${dateLabel}`}
                        className="rounded-lg border border-hairline bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-forest hover:text-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(reading.id)}
                        aria-label={`Delete ${slotLabel} reading on ${dateLabel}`}
                        className="rounded-lg border border-hairline bg-white px-3 py-1.5 text-xs font-medium text-[#b44332] transition-colors hover:border-[#b44332] hover:bg-[#fdf2f0] focus:outline-none focus:ring-2 focus:ring-[#b44332]/30"
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

