import { createContext, type ReactNode, useContext, useEffect, useState } from "react";
import { type Decision, deleteReport, loadReports, type Report, saveDecision } from "@/lib/reports";

type Reports = {
  reports: Report[] | null; // null until they have been loaded
  failed: boolean;
  reload: () => void;
  // Both return false when the database did not save the change.
  decide: (id: number, decision: Decision) => Promise<boolean>;
  remove: (id: number) => Promise<boolean>;
};

const ReportsContext = createContext<Reports | null>(null);

export function useReports(): Reports {
  const reports = useContext(ReportsContext);
  if (!reports) throw new Error("useReports needs a ReportsProvider above it.");
  return reports;
}

// The list and the page of one report share this, so a decision made on the page is already in the
// list when the moderator goes back.
export function ReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<Report[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    loadReports().then((loaded) => {
      if (!current) return;
      setFailed(loaded === null);
      if (loaded) setReports(loaded);
    });
    return () => {
      current = false;
    };
  }, [attempt]);

  async function decide(id: number, decision: Decision) {
    const saved = await saveDecision(id, decision);
    if (!saved) return false;
    setReports((list) => list && list.map((report) => (report.id === id ? saved : report)));
    return true;
  }

  async function remove(id: number) {
    if (!(await deleteReport(id))) return false;
    setReports((list) => list && list.filter((report) => report.id !== id));
    return true;
  }

  function reload() {
    setFailed(false);
    setAttempt((count) => count + 1);
  }

  return (
    <ReportsContext value={{ reports, failed, reload, decide, remove }}>{children}</ReportsContext>
  );
}
