const CHECKLIST_KEY = "placement.prp.testChecklist.v1";

export const TEST_ITEMS = [
  {
    id: "jd_required_validation",
    label: "JD required validation works",
    hint: "Try analyzing with empty JD and confirm a required error appears."
  },
  {
    id: "short_jd_warning",
    label: "Short JD warning shows for <200 chars",
    hint: "Paste a short JD under 200 characters and confirm warning text is shown."
  },
  {
    id: "skills_extraction_groups",
    label: "Skills extraction groups correctly",
    hint: "Use a JD with Core CS, Web, and Data keywords, then verify grouped skills."
  },
  {
    id: "round_mapping_changes",
    label: "Round mapping changes based on company + skills",
    hint: "Compare Amazon + DSA vs unknown startup + React/Node."
  },
  {
    id: "score_deterministic",
    label: "Score calculation is deterministic",
    hint: "Run analysis twice with same inputs and compare base score."
  },
  {
    id: "toggle_live_score",
    label: "Skill toggles update score live",
    hint: "Toggle I know this / Need practice and confirm final score updates instantly."
  },
  {
    id: "persistence_after_refresh",
    label: "Changes persist after refresh",
    hint: "Refresh /results and verify score/toggles remain."
  },
  {
    id: "history_saves_loads",
    label: "History saves and loads correctly",
    hint: "Create analyses, open /dashboard/assessments, and reopen entries."
  },
  {
    id: "export_content_correct",
    label: "Export buttons copy the correct content",
    hint: "Use copy and TXT export, then verify checklist/plan/questions text."
  },
  {
    id: "no_console_errors",
    label: "No console errors on core pages",
    hint: "Open console and navigate /, /dashboard/practice, /results, /dashboard/assessments."
  }
];

function emptyState() {
  return Object.fromEntries(TEST_ITEMS.map((item) => [item.id, false]));
}

export function readTestChecklist() {
  const fallback = emptyState();
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;
    return TEST_ITEMS.reduce((acc, item) => {
      acc[item.id] = parsed[item.id] === true;
      return acc;
    }, {});
  } catch {
    return fallback;
  }
}

export function writeTestChecklist(next) {
  const normalized = TEST_ITEMS.reduce((acc, item) => {
    acc[item.id] = next[item.id] === true;
    return acc;
  }, {});
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(normalized));
  return normalized;
}

export function resetTestChecklist() {
  const cleared = emptyState();
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(cleared));
  return cleared;
}

export function countPassed(checklistState) {
  return TEST_ITEMS.reduce((count, item) => count + (checklistState[item.id] ? 1 : 0), 0);
}

export function allTestsPassed(checklistState) {
  return countPassed(checklistState) === TEST_ITEMS.length;
}
