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
        round: "Round 1: Online Test (DSA + Aptitude)",
        why: "This filters for structured problem solving speed and baseline reasoning."
      },
      {
        round: "Round 2: Technical (DSA + Core CS)",
        why: "Interviewers validate depth in algorithms and CS fundamentals needed at scale."
      },
      {
        round: "Round 3: Tech + Projects",
        why: "Project discussions reveal implementation quality and ownership."
      },
      {
        round: "Round 4: HR",
        why: "Final alignment checks communication, intent, and long-term fit."
      }
    ];
  }

  if (size === "Startup (<200)" && hasReactOrNode) {
    return [
      {
        round: "Round 1: Practical Coding",
        why: "Startups prioritize immediate execution and hands-on coding ability."
      },
      {
        round: "Round 2: System Discussion",
        why: "You must reason about product trade-offs and lightweight architecture decisions."
      },
      {
        round: "Round 3: Culture Fit",
        why: "Small teams optimize for ownership mindset and communication reliability."
      }
    ];
  }

  if (size === "Mid-size (200-2000)") {
    return [
      {
        round: "Round 1: Aptitude + Coding Basics",
        why: "Checks structured thinking and coding fluency under constraints."
      },
      {
        round: "Round 2: Technical Deep Dive",
        why: "Evaluates stack proficiency and core concept clarity."
      },
      {
        round: "Round 3: Project + Collaboration",
        why: "Measures delivery approach, communication, and practical trade-off handling."
      },
      {
        round: "Round 4: Managerial / HR",
        why: "Confirms role alignment and work-style compatibility."
      }
    ];
  }

  return [
    {
      round: "Round 1: Coding + Fundamentals",
      why: "Initial screen validates practical implementation and concept grounding."
    },
    {
      round: "Round 2: Technical Discussion",
      why: "Focus is on real project decisions, debugging approach, and quality mindset."
    },
    {
      round: "Round 3: Team Fit",
      why: "Final round ensures communication clarity and responsibility ownership."
    }
  ];
}
