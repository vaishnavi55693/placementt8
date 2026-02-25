import { generateCompanyIntel, generateRoundMapping } from "./intel.js";

const HISTORY_KEY = "placement.readiness.history";
const LATEST_ID_KEY = "placement.readiness.latestId";
const CORRUPT_WARNING = "One saved entry couldn't be loaded. Create a new analysis.";

const FIELD_KEYS = ["coreCS", "languages", "web", "data", "cloud", "testing", "other"];

let lastReadWarning = "";

function safeString(value) {
  return typeof value === "string" ? value : "";
}

function safeArray(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
}

function toIsoOrNow(value) {
  if (typeof value === "string" && !Number.isNaN(Date.parse(value))) return value;
  return new Date().toISOString();
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `entry-${Date.now()}`;
}

function normalizeExtractedSkills(raw) {
  const normalized = {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: []
  };

  if (!raw || typeof raw !== "object") return normalized;

  if (FIELD_KEYS.every((key) => key in raw)) {
    FIELD_KEYS.forEach((key) => {
      normalized[key] = safeArray(raw[key]);
    });
    return normalized;
  }

  // Legacy key migration support.
  normalized.coreCS = safeArray(raw["Core CS"]);
  normalized.languages = safeArray(raw.Languages);
  normalized.web = safeArray(raw.Web);
  normalized.data = safeArray(raw.Data);
  normalized.cloud = safeArray(raw["Cloud/DevOps"]);
  normalized.testing = safeArray(raw.Testing);
  normalized.other = safeArray(raw.General);
  return normalized;
}

function normalizeChecklist(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => ({
        roundTitle: safeString(item?.roundTitle),
        items: safeArray(item?.items)
      }))
      .filter((item) => item.roundTitle);
  }

  if (raw && typeof raw === "object") {
    return Object.entries(raw).map(([roundTitle, items]) => ({
      roundTitle,
      items: safeArray(items)
    }));
  }

  return [];
}

function normalizePlan7Days(raw) {
  const source = Array.isArray(raw) ? raw : [];
  return source.map((item) => ({
    day: safeString(item?.day),
    focus: safeString(item?.focus),
    tasks: safeArray(item?.tasks)
  }));
}

function normalizeRoundMapping(raw, company, jdText, extractedSkills, companyIntel) {
  if (Array.isArray(raw)) {
    const normalized = raw
      .map((item) => ({
        roundTitle: safeString(item?.roundTitle || item?.round),
        focusAreas: safeArray(item?.focusAreas),
        whyItMatters: safeString(item?.whyItMatters || item?.why)
      }))
      .filter((item) => item.roundTitle && item.whyItMatters);
    if (normalized.length > 0) return normalized;
  }

  const intel =
    companyIntel ||
    (company.trim() ? generateCompanyIntel({ company, jdText, extractedSkills }) : null);
  return generateRoundMapping({ companyIntel: intel, extractedSkills });
}

function normalizeSkillConfidenceMap(rawMap, extractedSkills) {
  const allSkills = Object.values(extractedSkills).flat();
  const normalized = {};
  allSkills.forEach((skill) => {
    const value = rawMap && rawMap[skill] === "know" ? "know" : "practice";
    normalized[skill] = value;
  });
  return normalized;
}

function calculateFinalScore(baseScore, skillConfidenceMap) {
  const delta = Object.values(skillConfidenceMap).reduce(
    (acc, status) => acc + (status === "know" ? 2 : -2),
    0
  );
  return Math.max(0, Math.min(100, baseScore + delta));
}

function normalizeEntry(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = safeString(raw.id) || createId();
  const createdAt = toIsoOrNow(raw.createdAt);
  const company = safeString(raw.company);
  const role = safeString(raw.role);
  const jdText = safeString(raw.jdText);
  if (!jdText) return null;

  const extractedSkills = normalizeExtractedSkills(raw.extractedSkills);
  if (!Object.values(extractedSkills).flat().length) {
    extractedSkills.other = ["Communication", "Problem solving", "Basic coding", "Projects"];
  }

  const companyIntel = raw.companyIntel || (company ? generateCompanyIntel({ company, jdText, extractedSkills }) : null);
  const roundMapping = normalizeRoundMapping(raw.roundMapping, company, jdText, extractedSkills, companyIntel);
  const checklist = normalizeChecklist(raw.checklist);
  const plan7Days = normalizePlan7Days(raw.plan7Days || raw.plan);
  const questions = safeArray(raw.questions).slice(0, 10);

  const legacyBase = Number.isFinite(raw.baseScore)
    ? raw.baseScore
    : Number.isFinite(raw.baseReadinessScore)
      ? raw.baseReadinessScore
      : Number.isFinite(raw.readinessScore)
        ? raw.readinessScore
        : 0;
  const baseScore = Math.max(0, Math.min(100, legacyBase));
  const skillConfidenceMap = normalizeSkillConfidenceMap(raw.skillConfidenceMap, extractedSkills);
  const inferredFinal = calculateFinalScore(baseScore, skillConfidenceMap);
  const finalScore = Number.isFinite(raw.finalScore)
    ? Math.max(0, Math.min(100, raw.finalScore))
    : Number.isFinite(raw.readinessScore)
      ? Math.max(0, Math.min(100, raw.readinessScore))
      : inferredFinal;

  return {
    id,
    createdAt,
    company,
    role,
    jdText,
    extractedSkills,
    roundMapping,
    checklist,
    plan7Days,
    questions,
    baseScore,
    skillConfidenceMap,
    finalScore,
    updatedAt: toIsoOrNow(raw.updatedAt || createdAt),
    companyIntel
  };
}

function readHistoryRaw() {
  lastReadWarning = "";
  let parsed;

  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    parsed = JSON.parse(raw);
  } catch {
    lastReadWarning = CORRUPT_WARNING;
    return [];
  }

  if (!Array.isArray(parsed)) {
    lastReadWarning = CORRUPT_WARNING;
    return [];
  }

  let skipped = 0;
  const normalized = parsed
    .map((entry) => {
      const next = normalizeEntry(entry);
      if (!next) skipped += 1;
      return next;
    })
    .filter(Boolean);

  if (skipped > 0) {
    lastReadWarning = CORRUPT_WARNING;
  }

  localStorage.setItem(HISTORY_KEY, JSON.stringify(normalized));
  return normalized;
}

function writeHistory(entries) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

export function getHistoryLoadWarning() {
  return lastReadWarning;
}

export function saveAnalysisEntry(payload) {
  const now = new Date().toISOString();
  const normalized = normalizeEntry(
    {
      id: createId(),
      createdAt: now,
      updatedAt: now,
      ...payload
    }
  );

  if (!normalized) return null;

  const history = readHistoryRaw();
  const next = [normalized, ...history];
  writeHistory(next);
  localStorage.setItem(LATEST_ID_KEY, normalized.id);
  return normalized;
}

export function getHistoryEntries() {
  return readHistoryRaw();
}

export function getLatestEntry() {
  const history = readHistoryRaw();
  if (history.length === 0) return null;
  const latestId = localStorage.getItem(LATEST_ID_KEY);
  if (!latestId) return history[0];
  return history.find((entry) => entry.id === latestId) || history[0];
}

export function getEntryById(id) {
  if (!id) return null;
  const history = readHistoryRaw();
  return history.find((entry) => entry.id === id) || null;
}

export function updateHistoryEntry(id, updater) {
  if (!id) return null;
  const history = readHistoryRaw();
  const index = history.findIndex((entry) => entry.id === id);
  if (index === -1) return null;

  const current = history[index];
  const draft = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  const normalized = normalizeEntry(
    {
      ...current,
      ...draft,
      updatedAt: new Date().toISOString()
    }
  );

  if (!normalized) return null;

  history[index] = normalized;
  writeHistory(history);
  localStorage.setItem(LATEST_ID_KEY, normalized.id);
  return normalized;
}
