import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import { formatTodayHeader, getTodayDateInput } from "../utils/readingHelpers";
import AppHeader from "./AppHeader";
import ReadingFormModal from "./ReadingFormModal";
import ReadingsList from "./ReadingsList";
import ReportsView from "./ReportsView";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [readings, setReadings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchReadings = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await api.get("/api/readings");
      setReadings(data.readings || []);
    } catch (err) {
      setError(err.message || "Unable to load your readings.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    api
      .get("/api/readings")
      .then((data) => {
        if (!isMounted) return;
        setReadings(data.readings || []);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || "Unable to load your readings.");
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleDelete(readingId) {
    setDeletingId(readingId);
    setError("");
    try {
      await api.delete(`/api/readings/${readingId}`);
      await fetchReadings();
    } catch (err) {
      setError(err.message || "Unable to delete this reading.");
    } finally {
      setDeletingId(null);
    }
  }

  function openAddModal() {
    setEditingReading(null);
    setIsModalOpen(true);
  }

  function openEditModal(reading) {
    setEditingReading(reading);
    setIsModalOpen(true);
  }

  const todayStr = getTodayDateInput();
  const todayCount = readings.filter((r) => r.date === todayStr).length;
  const firstName = user?.name?.split(" ")[0] || user?.name || "there";

  return (
    <div className="min-h-svh bg-cream text-ink flex flex-col">
      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={logout}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-8 py-8 sm:py-10 space-y-8">
        {activeTab === "reports" ? (
          <ReportsView onNavigateToDashboard={() => setActiveTab("dashboard")} />
        ) : (
          <>
            <section className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 pb-6 border-b border-hairline">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-coral">
                  {formatTodayHeader()}
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-ink">
                  Hello, {firstName}
                </h1>
                <p className="text-sm text-muted">
                  You have logged{" "}
                  <span className="font-medium text-ink">
                    {todayCount} of 4
                  </span>{" "}
                  readings today.
                </p>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center justify-center rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-dark focus:outline-none focus:ring-2 focus:ring-forest/40 focus:ring-offset-2"
              >
                + Add reading
              </button>
            </section>

            {error ? (
              <div
                role="alert"
                className="rounded-2xl border border-[#f2c9c2] bg-[#fdf2f0] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <p className="text-sm text-[#b44332]">{error}</p>
                <button
                  type="button"
                  onClick={fetchReadings}
                  className="self-start sm:self-auto rounded-lg border border-[#e7b2a8] bg-white px-3 py-1.5 text-xs font-medium text-[#b44332] hover:bg-[#fdf2f0] focus:outline-none focus:ring-2 focus:ring-[#b44332]/30"
                >
                  Try again
                </button>
              </div>
            ) : null}

            <section aria-labelledby="recent-readings-heading" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2
                  id="recent-readings-heading"
                  className="font-serif text-2xl font-normal text-ink"
                >
                  Recent readings
                </h2>
                {readings.length > 0 ? (
                  <span className="text-xs text-muted">
                    {readings.length}{" "}
                    {readings.length === 1 ? "entry" : "entries"}
                  </span>
                ) : null}
              </div>

              {isLoading ? (
                <div className="rounded-2xl border border-hairline bg-white p-10 text-center text-sm text-muted">
                  Loading your readings...
                </div>
              ) : readings.length === 0 ? (
                <div className="rounded-2xl border border-hairline bg-white p-10 text-center space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-xl font-normal text-ink">
                      No readings recorded yet
                    </h3>
                    <p className="text-sm text-muted max-w-md mx-auto">
                      Log your first blood glucose reading to start building a clear daily record.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="rounded-xl bg-forest px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-forest-dark focus:outline-none focus:ring-2 focus:ring-forest/40"
                  >
                    Add your first reading
                  </button>
                </div>
              ) : (
                <ReadingsList
                  readings={readings}
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                  deletingId={deletingId}
                />
              )}
            </section>
          </>
        )}
      </main>

      <ReadingFormModal
        key={editingReading ? editingReading.id : isModalOpen ? "new" : "closed"}
        isOpen={isModalOpen}
        initialReading={editingReading}
        onClose={() => {
          setIsModalOpen(false);
          setEditingReading(null);
        }}
        onSuccess={async () => {
          setIsModalOpen(false);
          setEditingReading(null);
          await fetchReadings();
        }}
      />
    </div>
  );
}
