const ENTERPRISE_COMPANIES = [
  "amazon",
  "infosys",
  "tcs",
  "wipro",
  "accenture",
  "cognizant",
  "capgemini",
  "hcl",
  "ibm",
  "microsoft",
  "google",
  "meta",
  "oracle"
];

const MID_SIZE_COMPANIES = [
  "zoho",
  "freshworks",
  "atlassian",
  "razorpay",
  "swiggy",
  "zomato",
  "paytm"
];

function normalize(value) {
  return (value || "").toLowerCase().trim();
}

function hasAny(text, keywords) {
  return keywords.some((keyword) => text.includes(keyword));
}

function inferIndustry({ company, jdText, extractedSkills }) {
  const companyText = normalize(company);
  const jd = normalize(jdText);
  const skillBlob = Object.values(extractedSkills || {}).flat().join(" ").toLowerCase();
  const text = `${companyText} ${jd} ${skillBlob}`;

  if (hasAny(text, ["bank", "finance", "fintech", "payments", "insurance"])) return "Financial Technology";
  if (hasAny(text, ["health", "med", "pharma", "hospital"])) return "Healthcare Technology";
  if (hasAny(text, ["retail", "ecommerce", "e-commerce", "marketplace"])) return "E-commerce";
  if (hasAny(text, ["cloud", "saas", "platform"])) return "Cloud & SaaS";
  if (hasAny(text, ["consulting", "services", "outsourcing"])) return "Technology Services";

  return "Technology Services";
}

function inferSizeCategory(company) {
  const name = normalize(company);
  if (!name) return "Startup (<200)";
  if (ENTERPRISE_COMPANIES.some((known) => name.includes(known))) return "Enterprise (2000+)";
  if (MID_SIZE_COMPANIES.some((known) => name.includes(known))) return "Mid-size (200-2000)";
  return "Startup (<200)";
}

function flattenSkills(extractedSkills) {
  return Object.values(extractedSkills || {}).flat();
}

export function generateCompanyIntel({ company, jdText, extractedSkills }) {
  const sizeCategory = inferSizeCategory(company);
  const industry = inferIndustry({ company, jdText, extractedSkills });

  const hiringFocus =
    sizeCategory === "Enterprise (2000+)"
      ? "Structured DSA screening, strong core fundamentals, and role-fit consistency across rounds."
      : "Practical problem solving, stack depth, and project ownership with real execution trade-offs.";

  return {
    companyName: company,
    industry,
    sizeCategory,
    typicalHiringFocus: hiringFocus
  };
}

export function generateRoundMapping({ companyIntel, extractedSkills }) {
  const skills = flattenSkills(extractedSkills);
  const size = companyIntel?.sizeCategory || "Startup (<200)";
  const hasDsa = skills.includes("DSA");
  const hasReactOrNode = skills.includes("React") || skills.includes("Node.js");

  if (size === "Enterprise (2000+)" && hasDsa) {
    return [
      {
        roundTitle: "Round 1: Online Test (DSA + Aptitude)",
        focusAreas: ["DSA", "Aptitude", "Speed and accuracy"],
        whyItMatters: "This filters for structured problem solving speed and baseline reasoning."
      },
      {
        roundTitle: "Round 2: Technical (DSA + Core CS)",
        focusAreas: ["Algorithms", "Core CS", "Problem decomposition"],
        whyItMatters: "Interviewers validate depth in algorithms and CS fundamentals needed at scale."
      },
      {
        roundTitle: "Round 3: Tech + Projects",
        focusAreas: ["Projects", "Tech stack clarity", "Implementation trade-offs"],
        whyItMatters: "Project discussions reveal implementation quality and ownership."
      },
      {
        roundTitle: "Round 4: HR",
        focusAreas: ["Communication", "Role motivation", "Workstyle fit"],
        whyItMatters: "Final alignment checks communication, intent, and long-term fit."
      }
    ];
  }

  if (size === "Startup (<200)" && hasReactOrNode) {
    return [
      {
        roundTitle: "Round 1: Practical Coding",
        focusAreas: ["Live coding", "Debugging", "Problem-solving agility"],
        whyItMatters: "Startups prioritize immediate execution and hands-on coding ability."
      },
      {
        roundTitle: "Round 2: System Discussion",
        focusAreas: ["Architecture decisions", "Product trade-offs", "Stack depth"],
        whyItMatters: "You must reason about product trade-offs and lightweight architecture decisions."
      },
      {
        roundTitle: "Round 3: Culture Fit",
        focusAreas: ["Ownership mindset", "Team communication", "Execution reliability"],
        whyItMatters: "Small teams optimize for ownership mindset and communication reliability."
      }
    ];
  }

  if (size === "Mid-size (200-2000)") {
    return [
      {
        roundTitle: "Round 1: Aptitude + Coding Basics",
        focusAreas: ["Aptitude", "Coding basics", "Time management"],
        whyItMatters: "Checks structured thinking and coding fluency under constraints."
      },
      {
        roundTitle: "Round 2: Technical Deep Dive",
        focusAreas: ["Stack proficiency", "Core CS clarity", "Scenario reasoning"],
        whyItMatters: "Evaluates stack proficiency and core concept clarity."
      },
      {
        roundTitle: "Round 3: Project + Collaboration",
        focusAreas: ["Project impact", "Collaboration", "Delivery trade-offs"],
        whyItMatters: "Measures delivery approach, communication, and practical trade-off handling."
      },
      {
        roundTitle: "Round 4: Managerial / HR",
        focusAreas: ["Role alignment", "Communication", "Career intent"],
        whyItMatters: "Confirms role alignment and work-style compatibility."
      }
    ];
  }

  return [
    {
      roundTitle: "Round 1: Coding + Fundamentals",
      focusAreas: ["Basic coding", "Core fundamentals", "Reasoning clarity"],
      whyItMatters: "Initial screen validates practical implementation and concept grounding."
    },
    {
      roundTitle: "Round 2: Technical Discussion",
      focusAreas: ["Project walkthrough", "Debugging approach", "Code quality mindset"],
      whyItMatters: "Focus is on real project decisions, debugging approach, and quality mindset."
    },
    {
      roundTitle: "Round 3: Team Fit",
      focusAreas: ["Communication", "Ownership", "Team collaboration"],
      whyItMatters: "Final round ensures communication clarity and responsibility ownership."
    }
  ];
}
