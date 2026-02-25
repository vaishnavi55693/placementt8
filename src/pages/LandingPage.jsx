import { ArrowRight, BarChart3, Code2, Video } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { runAnalysis } from "../lib/analysis";
import { saveAnalysisEntry } from "../lib/storage";

const features = [
  {
    title: "Practice Problems",
    description: "Sharpen coding and aptitude skills through structured daily sets.",
    icon: Code2
  },
  {
    title: "Mock Interviews",
    description: "Simulate interview rounds and improve your communication confidence.",
    icon: Video
  },
  {
    title: "Track Progress",
    description: "Measure readiness with insights on strengths and improvement areas.",
    icon: BarChart3
  }
];

function LandingPage() {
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
    <div className="flex min-h-screen flex-col bg-slate-50">
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16 md:px-10">
        <section className="rounded-2xl border border-indigo-100 bg-white px-8 py-14 shadow-sm">
          <p className="mb-4 inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Placement Readiness Platform
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
            Ace Your Placement
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            Practice, assess, and prepare for your dream job
          </p>
          <Link
            to="/dashboard"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Get Started
            <ArrowRight size={16} />
          </Link>
        </section>

        <section className="mt-10 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Quick JD Analysis</h2>
          <p className="mt-1 text-sm text-slate-600">Company and role are optional. JD text is required.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <input
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-primary"
              placeholder="Company (optional)"
            />
            <input
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-primary"
              placeholder="Role (optional)"
            />
          </div>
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
            className="mt-4 h-40 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-primary"
            placeholder="Paste full JD here..."
            required
          />
          {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
          {warning ? <p className="mt-2 text-sm text-amber-700">{warning}</p> : null}
          <button
            onClick={handleAnalyze}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Analyze JD
          </button>
        </section>

        <section className="mt-14 grid gap-6 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 inline-flex rounded-lg bg-indigo-50 p-3 text-primary">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">{feature.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
              </article>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/70 px-6 py-6 text-center text-sm text-slate-500">
        Copyright {new Date().getFullYear()} Placement Readiness Platform. All rights reserved.
      </footer>
    </div>
  );
}

export default LandingPage;
