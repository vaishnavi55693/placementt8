import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { runAnalysis } from "../lib/analysis";
import { saveAnalysisEntry } from "../lib/storage";

function PracticePage() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  const handleAnalyze = () => {
    const trimmedJd = jdText.trim();

    if (!trimmedJd) {
      setError("Paste a job description to run analysis.");
      setWarning("");
      return;
    }

    if (trimmedJd.length < 200) {
      setWarning("This JD is too short to analyze deeply. Paste full JD for better output.");
    } else {
      setWarning("");
    }

    const analysis = runAnalysis({ company, role, jdText: trimmedJd });
    const entry = saveAnalysisEntry(analysis);
    if (!entry) {
      setError("Unable to save this analysis. Please try again.");
      return;
    }

    setError("");
    navigate(`/results?id=${entry.id}`);
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-slate-900">Practice</h2>
        <p className="mt-1 text-sm text-slate-600">Analyze a JD and generate your preparation strategy offline.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>JD Analysis Workspace</CardTitle>
          <CardDescription>Enter role context and paste JD text. No external APIs or scraping are used.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Company</span>
              <input
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-primary"
                placeholder="e.g. Acme Labs"
              />
            </label>
            <label className="space-y-1">
              <span className="text-sm font-medium text-slate-700">Role</span>
              <input
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-primary"
                placeholder="e.g. Software Engineer Intern"
              />
            </label>
          </div>

          <label className="space-y-1">
            <span className="text-sm font-medium text-slate-700">Job Description</span>
            <textarea
              value={jdText}
              onChange={(event) => {
                const next = event.target.value;
                setJdText(next);
                if (!next.trim()) {
                  setError("");
                  setWarning("");
                } else if (next.trim().length < 200) {
                  setWarning("This JD is too short to analyze deeply. Paste full JD for better output.");
                } else {
                  setWarning("");
                }
              }}
              className="h-56 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-primary"
              placeholder="Paste full JD here..."
              required
            />
          </label>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {warning ? <p className="text-sm text-amber-700">{warning}</p> : null}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAnalyze}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Analyze
            </button>
            <button
              onClick={() => navigate("/results")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              View Latest Results
            </button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default PracticePage;
