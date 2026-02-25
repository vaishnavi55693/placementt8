import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AnalysisResultView from "../components/AnalysisResultView";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { getEntryById, getHistoryLoadWarning, getLatestEntry } from "../lib/storage";

function ResultsPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");

  const entry = useMemo(() => {
    if (id) return getEntryById(id);
    return getLatestEntry();
  }, [id]);
  const loadWarning = useMemo(() => getHistoryLoadWarning(), [id]);

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900">Results</h2>
          <p className="mt-1 text-sm text-slate-600">Latest analysis or selected history item.</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/dashboard/practice"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            Analyze New JD
          </Link>
          <Link
            to="/dashboard/assessments"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Open History
          </Link>
        </div>
      </div>

      {loadWarning ? <p className="text-sm text-amber-700">{loadWarning}</p> : null}

      {entry ? (
        <AnalysisResultView entry={entry} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>No saved result found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600">Run an analysis from Practice, then return to this page.</p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

export default ResultsPage;
