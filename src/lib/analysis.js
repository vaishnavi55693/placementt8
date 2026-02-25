import { generateCompanyIntel, generateRoundMapping } from "./intel.js";

const SKILL_CATALOG = {
  coreCS: [
    { name: "DSA", pattern: /\b(dsa|data structures?|algorithms?)\b/i },
    { name: "OOP", pattern: /\b(oop|object[- ]oriented)\b/i },
    { name: "DBMS", pattern: /\bdbms\b/i },
    { name: "OS", pattern: /\b(os|operating systems?)\b/i },
    { name: "Networks", pattern: /\b(networks?|computer networks?)\b/i }
  ],
  languages: [
    { name: "Java", pattern: /\bjava\b/i },
    { name: "Python", pattern: /\bpython\b/i },
    { name: "JavaScript", pattern: /\bjavascript\b/i },
    { name: "TypeScript", pattern: /\btypescript\b/i },
    { name: "C", pattern: /(^|[^a-zA-Z0-9])(c)([^a-zA-Z0-9]|$)/i },
    { name: "C++", pattern: /\b(c\+\+|cpp)\b/i },
    { name: "C#", pattern: /\b(c#|csharp)\b/i },
    { name: "Go", pattern: /\b(go|golang)\b/i }
  ],
  web: [
    { name: "React", pattern: /\breact\b/i },
    { name: "Next.js", pattern: /\bnext(\.js)?\b/i },
    { name: "Node.js", pattern: /\bnode(\.js)?\b/i },
    { name: "Express", pattern: /\bexpress\b/i },
    { name: "REST", pattern: /\b(rest|restful)\b/i },
    { name: "GraphQL", pattern: /\bgraphql\b/i }
  ],
  data: [
    { name: "SQL", pattern: /\bsql\b/i },
    { name: "MongoDB", pattern: /\bmongodb\b/i },
    { name: "PostgreSQL", pattern: /\b(postgresql|postgres)\b/i },
    { name: "MySQL", pattern: /\bmysql\b/i },
    { name: "Redis", pattern: /\bredis\b/i }
  ],
  cloud: [
    { name: "AWS", pattern: /\baws\b/i },
    { name: "Azure", pattern: /\bazure\b/i },
    { name: "GCP", pattern: /\bgcp\b/i },
    { name: "Docker", pattern: /\bdocker\b/i },
    { name: "Kubernetes", pattern: /\bkubernetes\b/i },
    { name: "CI/CD", pattern: /\b(ci\/cd|cicd)\b/i },
    { name: "Linux", pattern: /\blinux\b/i }
  ],
  testing: [
    { name: "Selenium", pattern: /\bselenium\b/i },
    { name: "Cypress", pattern: /\bcypress\b/i },
    { name: "Playwright", pattern: /\bplaywright\b/i },
    { name: "JUnit", pattern: /\bjunit\b/i },
    { name: "PyTest", pattern: /\bpytest\b/i }
  ]
};

const DEFAULT_OTHER_SKILLS = ["Communication", "Problem solving", "Basic coding", "Projects"];

const QUESTION_BANK = {
  DSA: "How would you optimize search in sorted data?",
  OOP: "How do abstraction and encapsulation reduce system complexity?",
  DBMS: "What is normalization, and when do you denormalize?",
  OS: "How do processes and threads differ in memory behavior?",
  Networks: "What happens across layers when loading a web page?",
  Java: "How does the JVM memory model affect performance tuning?",
  Python: "When would you choose generators over lists in Python?",
  JavaScript: "How do closures impact asynchronous code behavior?",
  TypeScript: "How do union and generic types improve API safety?",
  C: "How do you prevent memory leaks in C programs?",
  "C++": "How does RAII help manage resources in C++?",
  "C#": "How does dependency injection improve testability in C#?",
  Go: "How would you design safe concurrent workers in Go?",
  React: "Explain state management options and when to use each.",
  "Next.js": "When would you use SSR vs static rendering in Next.js?",
  "Node.js": "How do you prevent event-loop blocking in Node.js?",
  Express: "How do middleware chains affect request handling in Express?",
  REST: "How do you design idempotent REST endpoints?",
  GraphQL: "How do you prevent over-fetching and n+1 queries in GraphQL?",
  SQL: "Explain indexing and when it helps.",
  MongoDB: "When should you embed documents versus reference them?",
  PostgreSQL: "Which PostgreSQL features improve data integrity at scale?",
  MySQL: "How do transaction isolation levels affect correctness in MySQL?",
  Redis: "When is Redis a cache versus a primary data structure store?",
  AWS: "How would you secure an AWS app with least privilege?",
  Azure: "How do you design high availability on Azure services?",
  GCP: "Which GCP services fit a containerized web API stack?",
  Docker: "How do you optimize Docker images for size and security?",
  Kubernetes: "How would you debug a crashing pod in Kubernetes?",
  "CI/CD": "What checks should block deployment in a CI/CD pipeline?",
  Linux: "Which Linux commands do you use for production triage?"
};

function dedupe(list) {
  return [...new Set(list)];
}

function emptySkillSchema() {
  return {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: []
  };
}

function flattenSkills(extractedSkills) {
  return Object.values(extractedSkills).flat();
}

function hasDetectedTechnicalSkills(extractedSkills) {
  return ["coreCS", "languages", "web", "data", "cloud", "testing"].some(
    (key) => (extractedSkills[key] || []).length > 0
  );
}

export function extractSkills(jdText) {
  const extracted = emptySkillSchema();

  Object.entries(SKILL_CATALOG).forEach(([group, skills]) => {
    extracted[group] = dedupe(
      skills.filter((skill) => skill.pattern.test(jdText)).map((skill) => skill.name)
    );
  });

  if (!hasDetectedTechnicalSkills(extracted)) {
    extracted.other = [...DEFAULT_OTHER_SKILLS];
  }

  return extracted;
}

function buildChecklist(extractedSkills) {
  const skills = flattenSkills(extractedSkills);
  const isFallback = extractedSkills.other.length > 0 && !hasDetectedTechnicalSkills(extractedSkills);

  const round1 = [
    "Revise percentages, probability, and logical reasoning sets.",
    "Practice 2 timed aptitude sections with accuracy tracking.",
    "Review language fundamentals and syntax edge-cases.",
    "Prepare concise self-introduction and career summary.",
    "Solve one basic debugging challenge under time limit."
  ];

  const round2 = [
    "Practice array, string, and hashmap problem patterns.",
    "Solve one medium-level problem with complexity analysis.",
    "Revise DBMS transaction, indexing, and normalization concepts.",
    "Review OS scheduling, memory, and process/thread models.",
    "Revise networking basics: HTTP, DNS, TCP/UDP, and latency."
  ];

  const round3 = [
    "Map JD stack to your top 2 projects with measurable impact.",
    "Prepare architecture walkthrough for one end-to-end project.",
    "Document trade-offs, failures, and optimizations you handled.",
    "Practice explaining APIs, data flow, and deployment setup.",
    "Prepare 3 behavioral stories linked to technical ownership."
  ];

  const round4 = [
    "Prepare role-fit narrative aligned to company goals.",
    "Draft responses for strengths, weaknesses, and conflict handling.",
    "Prepare salary/location/flexibility discussion boundaries.",
    "List 5 thoughtful questions to ask manager or HR.",
    "Rehearse closing statement with confidence and clarity."
  ];

  if (skills.includes("DSA")) round2.push("Solve binary search, two pointers, and DP starter problems.");
  if (skills.some((skill) => ["SQL", "PostgreSQL", "MySQL", "MongoDB"].includes(skill))) {
    round2.push("Practice 10 data-model and query optimization questions.");
  }
  if (skills.some((skill) => ["React", "Next.js"].includes(skill))) {
    round3.push("Prepare component lifecycle, rendering, and state management explanations.");
  }
  if (skills.some((skill) => ["Node.js", "Express", "REST", "GraphQL"].includes(skill))) {
    round3.push("Prepare API design and error-handling walkthroughs from your project.");
  }
  if (skills.some((skill) => ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "CI/CD", "Linux"].includes(skill))) {
    round3.push("Explain deployment flow, monitoring, and rollback strategy.");
  }
  if (isFallback) {
    round1.push("Practice communication clarity with 3 short mock introductions.");
    round2.push("Solve 2 beginner coding tasks and explain the approach aloud.");
    round3.push("Prepare one project story using problem-action-result format.");
  }

  return [
    { roundTitle: "Round 1: Aptitude / Basics", items: dedupe(round1).slice(0, 8) },
    { roundTitle: "Round 2: DSA + Core CS", items: dedupe(round2).slice(0, 8) },
    { roundTitle: "Round 3: Tech interview (projects + stack)", items: dedupe(round3).slice(0, 8) },
    { roundTitle: "Round 4: Managerial / HR", items: dedupe(round4).slice(0, 8) }
  ];
}

function buildPlan7Days(extractedSkills) {
  const skills = flattenSkills(extractedSkills);
  const isFallback = extractedSkills.other.length > 0 && !hasDetectedTechnicalSkills(extractedSkills);
  const frontend = skills.includes("React") || skills.includes("Next.js");
  const backend = skills.includes("Node.js") || skills.includes("Express") || skills.includes("REST");
  const data = skills.includes("SQL") || skills.includes("PostgreSQL") || skills.includes("MySQL") || skills.includes("MongoDB");

  return [
    { day: "Day 1", focus: "Basics + core CS", tasks: ["Revise OOP/OS/DBMS/network fundamentals.", "Create quick-reference notes for weak theory topics."] },
    { day: "Day 2", focus: "Basics + core CS", tasks: ["Solve 20 mixed aptitude questions.", "Practice concise explanations for core CS concepts."] },
    { day: "Day 3", focus: "DSA + coding practice", tasks: ["Solve 3 timed coding problems.", "Review complexity trade-offs for each solution."] },
    { day: "Day 4", focus: "DSA + coding practice", tasks: ["Practice recursion/DP and debugging patterns.", "Re-attempt one previously failed problem set."] },
    {
      day: "Day 5",
      focus: "Project + resume alignment",
      tasks: dedupe(
        [
          "Align resume bullets with JD skills and outcomes.",
          frontend ? "Revise frontend architecture and state decisions from your project." : null,
          backend ? "Revise API contracts, auth flow, and error handling choices." : null,
          data ? "Review schema design, joins/indexing, and query optimization examples." : null,
          isFallback ? "Refresh project storytelling with measurable outcomes and clear ownership." : null
        ].filter(Boolean)
      )
    },
    { day: "Day 6", focus: "Mock interview questions", tasks: ["Run one mock technical interview.", "Run one HR/managerial mock and refine answers."] },
    { day: "Day 7", focus: "Revision + weak areas", tasks: ["Revisit mistakes from the week.", "Do final revision of weak topics and confidence set."] }
  ];
}

function buildQuestions(extractedSkills) {
  const detected = flattenSkills(extractedSkills).filter((skill) => QUESTION_BANK[skill]);
  const specific = dedupe(detected).map((skill) => QUESTION_BANK[skill]);
  const fallback = [
    "How do you break down an unfamiliar problem before coding?",
    "How do you communicate trade-offs when requirements are ambiguous?",
    "Explain one project decision you would redesign and why.",
    "How do you ensure your resume reflects actual ownership?",
    "How do you prioritize bugs versus feature work under deadlines?",
    "What is your approach to writing testable, maintainable code?",
    "Describe a time you improved solution performance measurably.",
    "How do you prepare for an interview when the stack is unfamiliar?",
    "How do you convert feedback into an actionable improvement loop?",
    "What would your first 30 days in the role focus on?"
  ];

  return dedupe(specific.concat(fallback)).slice(0, 10);
}

function calculateBaseScore({ company, role, jdText, extractedSkills }) {
  const technicalCategories = ["coreCS", "languages", "web", "data", "cloud", "testing"];
  const detectedCategoryCount = technicalCategories.filter((key) => extractedSkills[key].length > 0).length;

  let score = 35;
  score += Math.min(detectedCategoryCount * 5, 30);
  if (company.trim()) score += 10;
  if (role.trim()) score += 10;
  if (jdText.length > 800) score += 10;
  return Math.min(100, score);
}

export function runAnalysis({ company = "", role = "", jdText = "" }) {
  const companyValue = company.trim();
  const roleValue = role.trim();
  const extractedSkills = extractSkills(jdText);
  const checklist = buildChecklist(extractedSkills);
  const plan7Days = buildPlan7Days(extractedSkills);
  const questions = buildQuestions(extractedSkills);
  const baseScore = calculateBaseScore({
    company: companyValue,
    role: roleValue,
    jdText,
    extractedSkills
  });

  const companyIntel = companyValue
    ? generateCompanyIntel({ company: companyValue, jdText, extractedSkills })
    : null;
  const roundMapping = generateRoundMapping({ companyIntel, extractedSkills });

  return {
    company: companyValue,
    role: roleValue,
    jdText,
    extractedSkills,
    roundMapping,
    checklist,
    plan7Days,
    questions,
    baseScore,
    skillConfidenceMap: {},
    finalScore: baseScore
  };
}
