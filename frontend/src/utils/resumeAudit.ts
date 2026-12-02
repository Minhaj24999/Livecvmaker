import type { ResumeData } from "../types/resume";

export interface AuditIssue {
  id: string;
  type: "missing_info" | "spelling" | "grammar";
  severity: "critical" | "warning" | "suggestion";
  section: "contact" | "summary" | "experience" | "education" | "skills" | "projects";
  targetId?: string; // e.g. experience item id or project id
  field?: string;
  title: string;
  description: string;
  originalText?: string;
  suggestedText?: string;
  contextSentence?: string;
}

export interface AuditResult {
  hasIssues: boolean;
  totalIssues: number;
  missingCount: number;
  spellingCount: number;
  grammarCount: number;
  issues: AuditIssue[];
}

// 1. Common Resume Spelling Dictionary
const SPELLING_DICTIONARY: Record<string, string> = {
  achievment: "achievement",
  achievments: "achievements",
  experiance: "experience",
  experianced: "experienced",
  managment: "management",
  responsable: "responsible",
  reponsible: "responsible",
  reponsibility: "responsibility",
  responsibilities: "responsibilities",
  devloper: "developer",
  devlopment: "development",
  enginer: "engineer",
  enginering: "engineering",
  succesful: "successful",
  succesfully: "successfully",
  imlemented: "implemented",
  implemnted: "implemented",
  optmized: "optimized",
  optmize: "optimize",
  optmizing: "optimizing",
  colaborated: "collaborated",
  colaboration: "collaboration",
  perfomance: "performance",
  maintainence: "maintenance",
  seperate: "separate",
  definately: "definitely",
  reccomend: "recommend",
  occured: "occurred",
  enviroment: "environment",
  neccessary: "necessary",
  proffesional: "professional",
  proffessional: "professional",
  comunication: "communication",
  technolgy: "technology",
  databse: "database",
  fluter: "Flutter",
  fronend: "frontend",
  bacend: "backend",
  fulstack: "full stack",
  architecure: "architecture",
  coordianted: "coordinated",
  troublshooting: "troubleshooting",
  supervized: "supervised",
  initiave: "initiative",
  delievered: "delivered",
  scalling: "scaling",
  integreted: "integrated",
  schedueled: "scheduled",
  qualifed: "qualified",
  analisys: "analysis",
  analyzis: "analysis",
  automtion: "automation",
  independant: "independent",
  goverment: "government",
  untill: "until"
};

// 2. Industry Proper Term Casing
const TERM_CASING: Record<string, string> = {
  "reactjs": "React.js",
  "react js": "React.js",
  "javascript": "JavaScript",
  "typescript": "TypeScript",
  "python": "Python",
  "fastapi": "FastAPI",
  "nodejs": "Node.js",
  "node js": "Node.js",
  "github": "GitHub",
  "postgresql": "PostgreSQL",
  "postgres": "PostgreSQL",
  "mongodb": "MongoDB",
  "tailwind": "Tailwind CSS",
  "tailwindcss": "Tailwind CSS",
  "html5": "HTML5",
  "css3": "CSS3",
  "graphql": "GraphQL"
};

// 3. Weak Passive Voice -> Strong Action Verb Grammar Rules
const PASSIVE_GRAMMAR_RULES: Array<{
  pattern: RegExp;
  replacement: string;
  reason: string;
}> = [
  {
    pattern: /\b(?:was\s+responsible\s+for\s+managing|responsible\s+for\s+managing|in\s+charge\s+of\s+managing)\b/gi,
    replacement: "Managed and directed",
    reason: "Use the active leadership verb 'Managed and directed' instead of passive phrasing."
  },
  {
    pattern: /\b(?:was\s+responsible\s+for\s+leading|responsible\s+for\s+leading)\b/gi,
    replacement: "Spearheaded and led",
    reason: "Replace weak phrasing with the decisive action verb 'Spearheaded and led'."
  },
  {
    pattern: /\b(?:was\s+responsible\s+for\s+developing|responsible\s+for\s+developing|worked\s+on\s+developing)\b/gi,
    replacement: "Engineered and developed",
    reason: "Use 'Engineered and developed' to clearly highlight technical ownership."
  },
  {
    pattern: /\b(?:was\s+responsible\s+for\s+creating|worked\s+on\s+creating)\b/gi,
    replacement: "Created and launched",
    reason: "'Created and launched' demonstrates completed, tangible deliverables."
  },
  {
    pattern: /\b(?:helped\s+with|assisted\s+in)\b/gi,
    replacement: "Collaborated to deliver",
    reason: "'Collaborated to deliver' emphasizes proactive teamwork and clear results."
  },
  {
    pattern: /\b(?:worked\s+on\s+improving)\b/gi,
    replacement: "Optimized and enhanced",
    reason: "'Optimized and enhanced' highlights measurable performance improvements."
  },
  {
    pattern: /\b(?:duties\s+included|my\s+responsibilities\s+were)\b/gi,
    replacement: "Key accomplishments included:",
    reason: "Focus on quantifiable achievements rather than a passive list of duties."
  }
];

// Helper to audit spelling in text
function auditSpellingInText(
  text: string,
  section: AuditIssue["section"],
  targetId?: string,
  field?: string
): AuditIssue[] {
  if (!text) return [];
  const issues: AuditIssue[] = [];
  const words = text.split(/[\s,.;:!?()\[\]"'/\\-]+/).filter(Boolean);

  for (const word of words) {
    const lower = word.toLowerCase();
    if (SPELLING_DICTIONARY[lower]) {
      const correct = SPELLING_DICTIONARY[lower];
      // preserve casing if first letter capitalized
      const suggested = word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()
        ? correct.charAt(0).toUpperCase() + correct.slice(1)
        : correct;

      issues.push({
        id: `spell-${section}-${targetId || "field"}-${word}-${Math.random()}`,
        type: "spelling",
        severity: "warning",
        section,
        targetId,
        field,
        title: `Spelling: "${word}"`,
        description: `Change "${word}" to "${suggested}" for clean ATS parsing.`,
        originalText: word,
        suggestedText: suggested,
        contextSentence: findSentenceWithWord(text, word)
      });
    } else if (TERM_CASING[lower] && word !== TERM_CASING[lower]) {
      const proper = TERM_CASING[lower];
      issues.push({
        id: `term-case-${section}-${targetId || "field"}-${word}-${Math.random()}`,
        type: "spelling",
        severity: "suggestion",
        section,
        targetId,
        field,
        title: `Industry capitalization: "${proper}"`,
        description: `Standard industry casing is "${proper}".`,
        originalText: word,
        suggestedText: proper,
        contextSentence: findSentenceWithWord(text, word)
      });
    }
  }

  return issues;
}

// Helper to audit grammar in text
function auditGrammarInText(
  text: string,
  section: AuditIssue["section"],
  targetId?: string,
  field?: string
): AuditIssue[] {
  if (!text) return [];
  const issues: AuditIssue[] = [];

  // 1. Repeated word detection (e.g. "the the", "in in", "and and")
  const repeatedRegex = /\b([a-zA-Z]{2,})\s+\1\b/gi;
  let match: RegExpExecArray | null;
  while ((match = repeatedRegex.exec(text)) !== null) {
    const word = match[1];
    issues.push({
      id: `repeat-${section}-${targetId || "field"}-${match.index}`,
      type: "grammar",
      severity: "warning",
      section,
      targetId,
      field,
      title: `Repeated word: "${match[0]}"`,
      description: `The word "${word}" appears twice consecutively. Remove the duplicate.`,
      originalText: match[0],
      suggestedText: word,
      contextSentence: findSentenceWithWord(text, match[0])
    });
  }

  // 2. Passive & weak opening rules
  for (const rule of PASSIVE_GRAMMAR_RULES) {
    const ruleMatch = text.match(rule.pattern);
    if (ruleMatch) {
      for (const phrase of ruleMatch) {
        issues.push({
          id: `passive-${section}-${targetId || "field"}-${phrase}-${Math.random()}`,
          type: "grammar",
          severity: "suggestion",
          section,
          targetId,
          field,
          title: `Action verb: "${phrase}"`,
          description: rule.reason,
          originalText: phrase,
          suggestedText: rule.replacement,
          contextSentence: findSentenceWithWord(text, phrase)
        });
      }
    }
  }

  // 3. Subject-Verb agreement heuristics
  const agreementRules = [
    { pattern: /\bI\s+has\b/gi, fix: "I have", reason: "Subject 'I' agrees with 'have', not 'has'." },
    { pattern: /\bhe\s+have\b/gi, fix: "he has", reason: "Subject 'he' agrees with 'has', not 'have'." },
    { pattern: /\bshe\s+have\b/gi, fix: "she has", reason: "Subject 'she' agrees with 'has', not 'have'." },
    { pattern: /\bwe\s+is\b/gi, fix: "we are", reason: "Subject 'we' agrees with 'are', not 'is'." },
    { pattern: /\bthey\s+is\b/gi, fix: "they are", reason: "Subject 'they' agrees with 'are', not 'is'." }
  ];

  for (const ar of agreementRules) {
    const agMatch = text.match(ar.pattern);
    if (agMatch) {
      for (const phrase of agMatch) {
        issues.push({
          id: `agree-${section}-${targetId || "field"}-${phrase}-${Math.random()}`,
          type: "grammar",
          severity: "warning",
          section,
          targetId,
          field,
          title: `Agreement: "${phrase}"`,
          description: ar.reason,
          originalText: phrase,
          suggestedText: ar.fix,
          contextSentence: findSentenceWithWord(text, phrase)
        });
      }
    }
  }

  // 4. Missing space after punctuation
  const punctuationSpacing = /([a-zA-Z0-9]),([a-zA-Z])/g;
  let puncMatch: RegExpExecArray | null;
  while ((puncMatch = punctuationSpacing.exec(text)) !== null) {
    issues.push({
      id: `punc-${section}-${targetId || "field"}-${puncMatch.index}`,
      type: "grammar",
      severity: "warning",
      section,
      targetId,
      field,
      title: `Missing space after comma: "${puncMatch[0]}"`,
      description: `Add a space after the comma: "${puncMatch[1]}, ${puncMatch[2]}"`,
      originalText: puncMatch[0],
      suggestedText: `${puncMatch[1]}, ${puncMatch[2]}`,
      contextSentence: findSentenceWithWord(text, puncMatch[0])
    });
  }

  return issues;
}

function findSentenceWithWord(fullText: string, target: string): string {
  const sentences = fullText.split(/(?<=[.!?\n])\s+/);
  for (const s of sentences) {
    if (s.toLowerCase().includes(target.toLowerCase())) {
      return s.trim();
    }
  }
  return fullText.slice(0, 120);
}

/**
 * Main Audit Scanner: Evaluates resume completeness, spelling, and grammar.
 */
export function runResumePreExportAudit(data: ResumeData): AuditResult {
  const issues: AuditIssue[] = [];

  // ==========================================
  // CHECK 1: Missing Documents & Essential Details
  // ==========================================
  const contact = data.contact;

  if (!contact.fullName?.trim()) {
    issues.push({
      id: "miss-name",
      type: "missing_info",
      severity: "critical",
      section: "contact",
      field: "fullName",
      title: "Missing Full Name",
      description: "Add your full legal name so employers know who this resume belongs to."
    });
  }

  if (!contact.email?.trim() || !contact.email.includes("@")) {
    issues.push({
      id: "miss-email",
      type: "missing_info",
      severity: "critical",
      section: "contact",
      field: "email",
      title: "Missing or Invalid Email",
      description: "Add an active email address where hiring teams can send interview invites."
    });
  }

  if (!contact.phone?.trim()) {
    issues.push({
      id: "miss-phone",
      type: "missing_info",
      severity: "warning",
      section: "contact",
      field: "phone",
      title: "Missing Phone Number",
      description: "Recruiters usually request a quick phone screen before scheduling technical interviews."
    });
  }

  if (!contact.city?.trim() && !contact.country?.trim()) {
    issues.push({
      id: "miss-location",
      type: "missing_info",
      severity: "warning",
      section: "contact",
      field: "city",
      title: "Missing Location (City or Country)",
      description: "Adding your city or region helps employers verify your work timezone."
    });
  }

  // Summary check
  const summaryWords = data.summary?.trim().split(/\s+/).filter(Boolean).length || 0;
  if (!data.summary?.trim()) {
    issues.push({
      id: "miss-summary",
      type: "missing_info",
      severity: "warning",
      section: "summary",
      field: "summary",
      title: "Missing Professional Summary",
      description: "A 2 to 3 sentence summary provides recruiters a quick overview of your experience."
    });
  } else if (summaryWords < 15) {
    issues.push({
      id: "short-summary",
      type: "missing_info",
      severity: "suggestion",
      section: "summary",
      field: "summary",
      title: "Summary is Very Brief (< 15 words)",
      description: "Consider expanding to 30–50 words to highlight your core strengths and key achievements."
    });
  }

  // Experience checks
  if (!data.experience || data.experience.length === 0) {
    issues.push({
      id: "miss-exp",
      type: "missing_info",
      severity: "warning",
      section: "experience",
      title: "No Work Experience Listed",
      description: "Include at least one relevant role, internship, or key project."
    });
  } else {
    data.experience.forEach((exp, idx) => {
      if (!exp.company?.trim()) {
        issues.push({
          id: `miss-exp-comp-${exp.id}`,
          type: "missing_info",
          severity: "critical",
          section: "experience",
          targetId: exp.id,
          field: "company",
          title: `Role #${idx + 1}: Missing Company Name`,
          description: "Specify the company or organization name."
        });
      }
      if (!exp.position?.trim()) {
        issues.push({
          id: `miss-exp-pos-${exp.id}`,
          type: "missing_info",
          severity: "critical",
          section: "experience",
          targetId: exp.id,
          field: "position",
          title: `Role #${idx + 1}: Missing Job Title`,
          description: "Job titles are key identifiers when applicant tracking systems parse your background."
        });
      }
      if (!exp.description?.trim()) {
        issues.push({
          id: `miss-exp-desc-${exp.id}`,
          type: "missing_info",
          severity: "warning",
          section: "experience",
          targetId: exp.id,
          field: "description",
          title: `Role #${idx + 1} (${exp.company || "Company"}): Missing Description`,
          description: "Add bullet points outlining your responsibilities and notable achievements."
        });
      }
    });
  }

  // Education check
  if (!data.education || data.education.length === 0) {
    issues.push({
      id: "miss-edu",
      type: "missing_info",
      severity: "warning",
      section: "education",
      title: "No Education Listed",
      description: "Add your highest degree, certificate, or academic institution."
    });
  } else {
    data.education.forEach((edu, idx) => {
      if (!edu.institution?.trim()) {
        issues.push({
          id: `miss-edu-inst-${edu.id}`,
          type: "missing_info",
          severity: "warning",
          section: "education",
          targetId: edu.id,
          field: "institution",
          title: `Education #${idx + 1}: Missing School/University Name`,
          description: "Enter the school, college, or university name."
        });
      }
      if (!edu.degree?.trim()) {
        issues.push({
          id: `miss-edu-deg-${edu.id}`,
          type: "missing_info",
          severity: "warning",
          section: "education",
          targetId: edu.id,
          field: "degree",
          title: `Education #${idx + 1}: Missing Degree or Certificate`,
          description: "Enter your degree or area of study (e.g. B.S. in Computer Science)."
        });
      }
    });
  }

  // Skills check
  if (!data.skills || data.skills.length < 3) {
    issues.push({
      id: "miss-skills",
      type: "missing_info",
      severity: "warning",
      section: "skills",
      title: `Add More Skills (${data.skills?.length || 0}/3 recommended)`,
      description: "Listing 5–10 relevant skills helps hiring managers quickly verify technical alignment."
    });
  }

  // ==========================================
  // CHECK 2 & 3: Spelling and Grammar Checks
  // ==========================================

  // Audit Summary
  if (data.summary) {
    issues.push(...auditSpellingInText(data.summary, "summary", undefined, "summary"));
    issues.push(...auditGrammarInText(data.summary, "summary", undefined, "summary"));
  }

  // Audit Experience Bullets & Descriptions
  (data.experience || []).forEach((exp) => {
    if (exp.position) {
      issues.push(...auditSpellingInText(exp.position, "experience", exp.id, "position"));
    }
    if (exp.description) {
      issues.push(...auditSpellingInText(exp.description, "experience", exp.id, "description"));
      issues.push(...auditGrammarInText(exp.description, "experience", exp.id, "description"));
    }
  });

  // Audit Projects
  (data.projects || []).forEach((proj) => {
    if (proj.title) {
      issues.push(...auditSpellingInText(proj.title, "projects", proj.id, "title"));
    }
    if (proj.description) {
      issues.push(...auditSpellingInText(proj.description, "projects", proj.id, "description"));
      issues.push(...auditGrammarInText(proj.description, "projects", proj.id, "description"));
    }
  });

  // Audit Education
  (data.education || []).forEach((edu) => {
    if (edu.fieldOfStudy) {
      issues.push(...auditSpellingInText(edu.fieldOfStudy, "education", edu.id, "fieldOfStudy"));
    }
  });

  const missingCount = issues.filter((i) => i.type === "missing_info").length;
  const spellingCount = issues.filter((i) => i.type === "spelling").length;
  const grammarCount = issues.filter((i) => i.type === "grammar").length;

  return {
    hasIssues: issues.length > 0,
    totalIssues: issues.length,
    missingCount,
    spellingCount,
    grammarCount,
    issues
  };
}

/**
 * Applies a specific spelling or grammar fix directly to ResumeData and returns the updated copy.
 */
export function applyIssueCorrectionToResume(resume: ResumeData, issue: AuditIssue): ResumeData {
  if (!issue.originalText || !issue.suggestedText) return resume;

  const replaceInString = (str: string, orig: string, repl: string) => {
    const esc = orig.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return str.replace(new RegExp(`\\b${esc}\\b`, "g"), repl);
  };

  const updated: ResumeData = JSON.parse(JSON.stringify(resume));

  if (issue.section === "summary" && updated.summary) {
    updated.summary = replaceInString(updated.summary, issue.originalText, issue.suggestedText);
  } else if (issue.section === "experience" && issue.targetId) {
    const exp = updated.experience.find((e) => e.id === issue.targetId);
    if (exp) {
      if (issue.field === "position" && exp.position) {
        exp.position = replaceInString(exp.position, issue.originalText, issue.suggestedText);
      } else if (exp.description) {
        exp.description = replaceInString(exp.description, issue.originalText, issue.suggestedText);
      }
    }
  } else if (issue.section === "projects" && issue.targetId) {
    const proj = updated.projects.find((p) => p.id === issue.targetId);
    if (proj) {
      if (issue.field === "title" && proj.title) {
        proj.title = replaceInString(proj.title, issue.originalText, issue.suggestedText);
      } else if (proj.description) {
        proj.description = replaceInString(proj.description, issue.originalText, issue.suggestedText);
      }
    }
  } else if (issue.section === "education" && issue.targetId) {
    const edu = updated.education.find((e) => e.id === issue.targetId);
    if (edu && edu.fieldOfStudy) {
      edu.fieldOfStudy = replaceInString(edu.fieldOfStudy, issue.originalText, issue.suggestedText);
    }
  }

  return updated;
}
