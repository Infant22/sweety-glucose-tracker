import { useEffect, useState } from "react";
import { api } from "../utils/api";
import {
  SLOT_LABEL_MAP,
  formatFriendlyDate,
  getTodayDateInput,
} from "../utils/readingHelpers";

const PERIOD_OPTIONS = [
  { id: "daily", label: "Daily" },
  { id: "month-to-date", label: "Month to date" },
  { id: "previous-month", label: "Previous month" },
];

export default function ReportsView({ onNavigateToDashboard }) {
  const [period, setPeriod] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(() => getTodayDateInput());
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const queryPath =
      period === "daily"
        ? `/api/reports?period=daily&date=${encodeURIComponent(selectedDate)}`
        : `/api/reports?period=${encodeURIComponent(period)}`;

    api
      .get(queryPath)
      .then((data) => {
        if (!isMounted) return;
        setReport(data);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setReport(null);
        setError(err.message || "Unable to load this report.");
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [period, selectedDate, reloadKey]);

  function handlePeriodChange(nextPeriod) {
    if (nextPeriod === period) return;
    setIsLoading(true);
    setError("");
    setPeriod(nextPeriod);
  }

  function handleDateChange(event) {
    setIsLoading(true);
    setError("");
    setSelectedDate(event.target.value);
  }

  function handleRetry() {
    setIsLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  }

  const rangeLabel = report
    ? report.startDate === report.endDate
      ? formatFriendlyDate(report.startDate)
      : `${formatFriendlyDate(report.startDate)} – ${formatFriendlyDate(report.endDate)}`
    : "";

  const summary = report?.summary;
  const readings = report?.readings || [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 pb-6 border-b border-hairline">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-widest uppercase text-coral">
            Summary &amp; Trends
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-ink">
            Glucose reports
          </h1>
          <p className="text-sm text-muted">
            Review your daily readings, month-to-date progress, and previous month overview.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div
            role="group"
            aria-label="Report period"
            className="inline-flex rounded-xl border border-hairline bg-cream-soft/70 p-1"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const isSelected = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePeriodChange(opt.id)}
                  aria-pressed={isSelected}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-forest/30 ${
                    isSelected
                      ? "bg-white text-forest shadow-2xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {period === "daily" ? (
            <div className="flex items-center gap-2">
              <label htmlFor="report-date" className="sr-only">
                Select report date
              </label>
              <input
                id="report-date"
                type="date"
                max={getTodayDateInput()}
                value={selectedDate}
                onChange={handleDateChange}
                className="rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm text-ink transition-colors focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>
          ) : null}
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-2xl border border-hairline bg-white p-10 text-center text-sm text-muted">
          Loading report...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-[#f2c9c2] bg-[#fdf2f0] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <p className="text-sm text-[#b44332]">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="self-start sm:self-auto rounded-lg border border-[#e7b2a8] bg-white px-3 py-1.5 text-xs font-medium text-[#b44332] hover:bg-[#fdf2f0] focus:outline-none focus:ring-2 focus:ring-[#b44332]/30"
          >
            Try again
          </button>
        </div>
      ) : !summary || summary.count === 0 ? (
        <section className="rounded-2xl border border-hairline bg-white p-10 text-center space-y-4">
          {rangeLabel ? (
            <p className="text-xs font-medium uppercase tracking-wider text-muted">
              {rangeLabel}
            </p>
          ) : null}
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl font-normal text-ink">
              No readings for this period
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
              There are no blood glucose readings recorded in this date range yet. Add a reading on your dashboard to see your summary here.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToDashboard}
            className="rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-dark focus:outline-none focus:ring-2 focus:ring-forest/40"
          >
            Go to Dashboard
          </button>
        </section>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">
              Showing report for{" "}
              <span className="font-medium text-ink">{rangeLabel}</span>
            </p>
          </div>

          <section
            aria-label="Report summary statistics"
            className="grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-hairline bg-white divide-y lg:divide-y-0 lg:divide-x divide-hairline overflow-hidden"
          >
            <div className="p-6 space-y-1 border-r lg:border-r-0 border-hairline">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Average
              </p>
              <p className="font-serif text-3xl text-forest tabular-nums">
                {summary.average}
                <span className="ml-1.5 font-sans text-xs font-normal text-muted">
                  mg/dL
                </span>
              </p>
            </div>

            <div className="p-6 space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Highest
              </p>
              <p className="font-serif text-3xl text-ink tabular-nums">
                {summary.highest}
                <span className="ml-1.5 font-sans text-xs font-normal text-muted">
                  mg/dL
                </span>
              </p>
            </div>

            <div className="p-6 space-y-1 border-r lg:border-r-0 border-hairline">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Lowest
              </p>
              <p className="font-serif text-3xl text-ink tabular-nums">
                {summary.lowest}
                <span className="ml-1.5 font-sans text-xs font-normal text-muted">
                  mg/dL
                </span>
              </p>
            </div>

            <div className="p-6 space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted">
                Readings
              </p>
              <p className="font-serif text-3xl text-ink tabular-nums">
                {summary.count}
              </p>
            </div>
          </section>

          {readings.length > 0 ? (
            <section aria-labelledby="report-readings-heading" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  id="report-readings-heading"
                  className="font-serif text-2xl font-normal text-ink"
                >
                  {period === "daily" ? "Readings for this day" : "Readings in this period"}
                </h2>
                <span className="text-xs text-muted">
                  {readings.length} {readings.length === 1 ? "entry" : "entries"}
                </span>
              </div>

              <div className="rounded-2xl border border-hairline bg-white overflow-hidden">
                <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-3.5 border-b border-hairline bg-cream-soft/60 text-xs font-medium uppercase tracking-wider text-muted">
                  <div className="sm:col-span-4">Date</div>
                  <div className="sm:col-span-5">Time slot</div>
                  <div className="sm:col-span-3 text-right">Glucose</div>
                </div>

                <ul className="divide-y divide-hairline">
                  {readings.map((reading) => {
                    const slotLabel = SLOT_LABEL_MAP[reading.slot] || reading.slot;
                    const isElevated = reading.value > 140 || reading.value < 70;

                    return (
                      <li
                        key={reading.id}
                        className="px-5 py-4 sm:px-6 transition-colors hover:bg-cream/50"
                      >
                        <div className="flex flex-col gap-2 sm:grid sm:grid-cols-12 sm:items-center sm:gap-4">
                          <div className="sm:col-span-4 text-sm font-medium text-ink">
                            {formatFriendlyDate(reading.date)}
                          </div>
                          <div className="sm:col-span-5 text-sm text-muted">
                            {slotLabel}
                          </div>
                          <div className="sm:col-span-3 flex items-center sm:justify-end gap-2">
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
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

