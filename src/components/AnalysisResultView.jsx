import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { updateHistoryEntry } from "../lib/storage";
import { generateCompanyIntel, generateRoundMapping } from "../lib/intel";

const SKILL_LABELS = {
  coreCS: "Core CS",
  languages: "Languages",
  web: "Web",
  data: "Data",
  cloud: "Cloud/DevOps",
  testing: "Testing",
  other: "Other"
};

function ProgressBar({ value }) {
  return (
    <div className="h-2 rounded-full bg-slate-100">
      <div className="h-2 rounded-full bg-primary transition-all duration-300" style={{ width: `${Math.min(value, 100)}%` }} />
    </div>
  );
}

function SectionTitle({ children }) {
  return <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{children}</h3>;
}

function calculateFinalScore(baseScore, map, skills) {
  const delta = skills.reduce((acc, skill) => acc + ((map[skill] || "practice") === "know" ? 2 : -2), 0);
  return Math.max(0, Math.min(100, baseScore + delta));
}

export default function AnalysisResultView({ entry }) {
  if (!entry) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No analysis available</CardTitle>
          <CardDescription>Run an analysis from Practice to generate results.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const groupedSkills = Object.entries(entry.extractedSkills || {})
    .map(([key, skills]) => [key, Array.isArray(skills) ? skills : []])
    .filter(([, skills]) => skills.length > 0);
  const allSkills = useMemo(() => groupedSkills.flatMap(([, skills]) => skills), [groupedSkills]);
  const baseScore = Number.isFinite(entry.baseScore) ? entry.baseScore : 0;
  const initialMap = useMemo(() => {
    const fallback = Object.fromEntries(allSkills.map((skill) => [skill, "practice"]));
    return { ...fallback, ...(entry.skillConfidenceMap || {}) };
  }, [allSkills, entry.skillConfidenceMap]);
  const [skillConfidenceMap, setSkillConfidenceMap] = useState(initialMap);

  const companyName = entry.company?.trim() || "";
  const companyIntel = useMemo(() => {
    if (!companyName) return null;
    return entry.companyIntel || generateCompanyIntel({ company: companyName, jdText: entry.jdText, extractedSkills: entry.extractedSkills });
  }, [companyName, entry.companyIntel, entry.extractedSkills, entry.jdText]);
  const roundMapping = useMemo(() => {
    if (Array.isArray(entry.roundMapping) && entry.roundMapping.length > 0) return entry.roundMapping;
    return generateRoundMapping({ companyIntel, extractedSkills: entry.extractedSkills });
  }, [companyIntel, entry.extractedSkills, entry.roundMapping]);

  const finalScore = useMemo(
    () => calculateFinalScore(baseScore, skillConfidenceMap, allSkills),
    [allSkills, baseScore, skillConfidenceMap]
  );

  useEffect(() => {
    setSkillConfidenceMap(initialMap);
  }, [initialMap]);

  useEffect(() => {
    if (!entry.id) return;
    updateHistoryEntry(entry.id, (current) => ({
      ...current,
      skillConfidenceMap,
      finalScore
    }));
  }, [entry.id, finalScore, skillConfidenceMap]);

  const weakSkills = allSkills.filter((skill) => (skillConfidenceMap[skill] || "practice") === "practice").slice(0, 3);

  const checklistText = useMemo(
    () =>
      (entry.checklist || [])
        .map((section) => `${section.roundTitle}\n${(section.items || []).map((item) => `- ${item}`).join("\n")}`)
        .join("\n\n"),
    [entry.checklist]
  );

  const planText = useMemo(
    () =>
      (entry.plan7Days || [])
        .map((day) => `${day.day}: ${day.focus}\n${(day.tasks || []).map((task) => `- ${task}`).join("\n")}`)
        .join("\n\n"),
    [entry.plan7Days]
  );

  const questionsText = useMemo(
    () => (entry.questions || []).map((question, index) => `${index + 1}. ${question}`).join("\n"),
    [entry.questions]
  );

  const fullTextExport = useMemo(() => {
    const skillsText = groupedSkills
      .map(([key, skills]) => `${SKILL_LABELS[key] || key}: ${skills.join(", ")}`)
      .join("\n");
    const mappingText = roundMapping
      .map(
        (item) =>
          `${item.roundTitle}\nFocus Areas: ${(item.focusAreas || []).join(", ")}\nWhy this round matters: ${item.whyItMatters}`
      )
      .join("\n\n");

    return [
      `Company: ${entry.company || "Unknown Company"}`,
      `Role: ${entry.role || "N/A"}`,
      `Base Score: ${baseScore}/100`,
      `Final Score: ${finalScore}/100`,
      "",
      "Key Skills Extracted",
      skillsText,
      "",
      "Round Mapping",
      mappingText,
      "",
      "Round-wise Preparation Checklist",
      checklistText,
      "",
      "7-day Plan",
      planText,
      "",
      "10 Likely Interview Questions",
      questionsText
    ].join("\n");
  }, [baseScore, checklistText, entry.company, entry.role, finalScore, groupedSkills, planText, questionsText, roundMapping]);

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // no-op
    }
  }

  function downloadTxt() {
    const blob = new Blob([fullTextExport], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `placement-results-${entry.id || "latest"}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Readiness Score</CardTitle>
          <CardDescription>
            {entry.company || "Unknown Company"} {entry.role ? `| ${entry.role}` : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Base Score</p>
              <p className="text-2xl font-bold text-slate-900">{baseScore}/100</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Final Score</p>
              <p className="text-2xl font-bold text-slate-900">{finalScore}/100</p>
            </div>
          </div>
          <ProgressBar value={finalScore} />
          <p className="text-xs text-slate-500">Final score updates only from skill confidence toggles.</p>
        </CardContent>
      </Card>

      {companyIntel ? (
        <Card>
          <CardHeader>
            <CardTitle>Company Intel</CardTitle>
            <CardDescription>Demo Mode: Company intel generated heuristically.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Company</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{companyIntel.companyName}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Industry</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{companyIntel.industry}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs uppercase tracking-wide text-slate-500">Estimated Size</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{companyIntel.sizeCategory}</p>
              </div>
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-600">Typical Hiring Focus</p>
              <p className="mt-1 text-sm text-slate-800">{companyIntel.typicalHiringFocus}</p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Round Mapping</CardTitle>
          <CardDescription>Timeline generated from detected skills and company context.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {roundMapping.map((item, index) => (
              <div key={item.roundTitle} className="relative pl-8">
                <span className="absolute left-0 top-1.5 h-3 w-3 rounded-full bg-primary" />
                {index < roundMapping.length - 1 ? (
                  <span className="absolute left-[5px] top-5 h-[calc(100%-6px)] w-px bg-slate-300" />
                ) : null}
                <p className="text-sm font-semibold text-slate-900">{item.roundTitle}</p>
                <p className="mt-1 text-sm text-slate-600">Focus areas: {(item.focusAreas || []).join(", ")}</p>
                <p className="mt-1 text-sm text-slate-600">Why this round matters: {item.whyItMatters}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Skills Extracted</CardTitle>
          <CardDescription>Grouped from the provided JD text using offline heuristics.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {groupedSkills.map(([key, skills]) => (
            <div key={key} className="space-y-2">
              <SectionTitle>{SKILL_LABELS[key] || key}</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {skills.map((skill) => (
                  <div key={skill} className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <p className="mb-2 text-xs font-semibold text-slate-900">{skill}</p>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setSkillConfidenceMap((prev) => ({ ...prev, [skill]: "know" }))}
                        className={[
                          "rounded-md px-2 py-1 text-xs font-medium transition",
                          (skillConfidenceMap[skill] || "practice") === "know"
                            ? "bg-primary text-white"
                            : "border border-slate-300 bg-white text-slate-700 hover:border-primary hover:text-primary"
                        ].join(" ")}
                      >
                        I know this
                      </button>
                      <button
                        onClick={() => setSkillConfidenceMap((prev) => ({ ...prev, [skill]: "practice" }))}
                        className={[
                          "rounded-md px-2 py-1 text-xs font-medium transition",
                          (skillConfidenceMap[skill] || "practice") === "practice"
                            ? "bg-slate-900 text-white"
                            : "border border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900"
                        ].join(" ")}
                      >
                        Need practice
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Round-wise Preparation Checklist</CardTitle>
          <CardDescription>Template-driven checklist adjusted for detected skills.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {(entry.checklist || []).map((section) => (
            <div key={section.roundTitle} className="space-y-2">
              <SectionTitle>{section.roundTitle}</SectionTitle>
              <ul className="space-y-1 text-sm text-slate-700">
                {(section.items || []).map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="pt-1 text-primary">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7-day Plan</CardTitle>
          <CardDescription>Execution plan aligned to your detected stack.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(entry.plan7Days || []).map((day) => (
            <div key={day.day} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-900">
                {day.day}: {day.focus}
              </p>
              <ul className="mt-1 space-y-1 text-sm text-slate-700">
                {(day.tasks || []).map((task) => (
                  <li key={task}>• {task}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>10 Likely Interview Questions</CardTitle>
          <CardDescription>Skill-specific questions generated from detected technologies.</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2 text-sm text-slate-700">
            {(entry.questions || []).map((question, index) => (
              <li key={question}>
                <span className="mr-2 font-semibold text-slate-900">{index + 1}.</span>
                {question}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export Tools</CardTitle>
          <CardDescription>Copy or download your current plan and interview prep outputs.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <button
            onClick={() => copyText(planText)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            Copy 7-day plan
          </button>
          <button
            onClick={() => copyText(checklistText)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            Copy round checklist
          </button>
          <button
            onClick={() => copyText(questionsText)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            Copy 10 questions
          </button>
          <button
            onClick={downloadTxt}
            className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Download as TXT
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Action Next</CardTitle>
          <CardDescription>Immediate focus area based on skills marked for practice.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(weakSkills.length > 0 ? weakSkills : ["No weak skills marked"]).map((skill) => (
              <span key={skill} className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                {skill}
              </span>
            ))}
          </div>
          <p className="text-sm font-medium text-slate-700">Start Day 1 plan now.</p>
        </CardContent>
      </Card>
    </div>
  );
}
