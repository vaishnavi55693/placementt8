import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { getHistoryEntries, getHistoryLoadWarning } from "../lib/storage";

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function AssessmentsPage() {
  const navigate = useNavigate();
  const history = useMemo(() => getHistoryEntries(), []);
  const loadWarning = useMemo(() => getHistoryLoadWarning(), []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Assessments</h2>
        <p className="mt-1 text-sm text-slate-600">History of JD analyses saved locally in this browser.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>Click an entry to open the full result in /results.</CardDescription>
        </CardHeader>
        <CardContent>
          {loadWarning ? <p className="mb-3 text-sm text-amber-700">{loadWarning}</p> : null}
          {history.length === 0 ? (
            <p className="text-sm text-slate-600">No history yet. Run your first analysis from Practice.</p>
          ) : (
            <ul className="space-y-3">
              {history.map((entry) => (
                <li key={entry.id}>
                  <button
                    onClick={() => navigate(`/results?id=${entry.id}`)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-primary hover:bg-indigo-50"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm font-semibold text-slate-900">
                        {entry.company || "Unknown Company"} {entry.role ? `| ${entry.role}` : ""}
                      </p>
                      <p className="text-xs text-slate-500">{formatDate(entry.createdAt)}</p>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">Readiness Score: {entry.finalScore}/100</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export default AssessmentsPage;
