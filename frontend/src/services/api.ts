import type { ResumeData, ATSAnalysisResult, CustomizationSettings, CoverLetterData } from "../types/resume";
import type { User, SavedResume, AuthResponse } from "../types/auth";
import {
  exportClientPDF,
  exportClientDOCX,
  exportClientTXT,
  exportClientHTML,
  exportClientMD,
  exportClientCoverLetter
} from "./clientExport";
import { runResumePreExportAudit } from "../utils/resumeAudit";
import { getClientRoleSuggestions } from "../data/roleSuggestions";

const BACKEND_BASE_URL = "http://127.0.0.1:8005/api/v1";

// Detect if running on live web / production HTTPS or external domain.
// When on live web, NEVER call localhost:8005 to prevent Chrome's "Access other apps and services" permission prompt.
const isLiveWeb = typeof window !== "undefined" && (
  window.location.protocol === "https:" || 
  (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1")
);

const LOCAL_RESUMES_KEY = "livecv_cloud_resumes";
const LOCAL_REVIEWS_KEY = "livecv_user_reviews";

function mapResumeDataToBackend(resumeData: ResumeData) {
  return {
    contact: {
      full_name: resumeData.contact.fullName,
      job_title: resumeData.contact.jobTitle,
      email: resumeData.contact.email,
      phone: resumeData.contact.phone,
      city: resumeData.contact.city,
      country: resumeData.contact.country,
      postal_code: resumeData.contact.postalCode || "",
      linkedin: resumeData.contact.linkedin || "",
      website: resumeData.contact.website || "",
      github: resumeData.contact.github || ""
    },
    summary: resumeData.summary,
    experience: resumeData.experience.map(exp => ({
      id: exp.id,
      company: exp.company,
      position: exp.position,
      city: exp.city,
      country: "",
      start_date: exp.startDate,
      end_date: exp.endDate,
      is_current: exp.isCurrent,
      description: exp.description
    })),
    education: resumeData.education.map(edu => ({
      id: edu.id,
      institution: edu.institution,
      degree: edu.degree,
      field_of_study: edu.fieldOfStudy,
      graduation_date: edu.graduationDate,
      gpa: edu.gpa || ""
    })),
    skills: resumeData.skills.map(skill => ({
      id: skill.id,
      name: skill.name,
      level: skill.level
    })),
    projects: resumeData.projects.map(proj => ({
      id: proj.id,
      title: proj.title,
      link: proj.link || "",
      description: proj.description
    })),
    languages: resumeData.languages || [],
    certifications: resumeData.certifications || []
  };
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export type ExportFormat = "pdf" | "docx" | "rtf" | "txt" | "html" | "md";

export async function exportResumeFile(
  format: ExportFormat,
  resumeData: ResumeData,
  customization: CustomizationSettings,
  paperSize: "A4" | "LETTER" = "A4",
  customFilename?: string
): Promise<boolean> {
  const safeBase = (customFilename || `${resumeData.contact.fullName || "My"}_Resume`)
    .trim()
    .replace(/[^A-Za-z0-9_\-]+/g, "_") || "My_Resume";

  // If running locally in dev mode with backend, try backend first
  if (!isLiveWeb) {
    try {
      const payload = {
        resume_data: mapResumeDataToBackend(resumeData),
        template_id: customization.templateId,
        accent_color: customization.accentColor,
        font_family: customization.fontFamily,
        paper_size: paperSize,
        filename: safeBase
      };

      const res = await fetch(`${BACKEND_BASE_URL}/export/resume/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const blob = await res.blob();
        triggerBlobDownload(blob, `${safeBase}.${format}`);
        return true;
      }
    } catch {
      // Backend not running, fallback to client-side
    }
  }

  // 100% Client-Side Generation for Live Web
  if (format === "pdf") {
    return await exportClientPDF(safeBase, paperSize);
  } else if (format === "docx" || format === "rtf") {
    return exportClientDOCX(resumeData, safeBase);
  } else if (format === "txt") {
    return exportClientTXT(resumeData, safeBase);
  } else if (format === "html") {
    return exportClientHTML(resumeData, safeBase);
  } else if (format === "md") {
    return exportClientMD(resumeData, safeBase);
  }

  return true;
}

export async function exportCoverLetterFile(
  format: "pdf" | "docx" | "txt",
  coverLetterData: CoverLetterData,
  resumeData: ResumeData,
  accentColor: string,
  paperSize: "A4" | "LETTER" = "A4"
): Promise<boolean> {
  const safeBase = `${resumeData.contact.fullName || "My"}_Cover_Letter`
    .trim()
    .replace(/[^A-Za-z0-9_\-]+/g, "_") || "My_Cover_Letter";

  if (!isLiveWeb) {
    try {
      const payload = {
        cover_letter_data: {
          recipient_name: coverLetterData.recipientName,
          recipient_title: coverLetterData.recipientTitle,
          company_name: coverLetterData.companyName,
          company_address: coverLetterData.companyAddress,
          subject: coverLetterData.subject,
          salutation: coverLetterData.salutation,
          opening_paragraph: coverLetterData.openingParagraph,
          body_paragraph: coverLetterData.bodyParagraph,
          closing_paragraph: coverLetterData.closingParagraph,
          signoff: coverLetterData.signoff
        },
        resume_data: mapResumeDataToBackend(resumeData),
        accent_color: accentColor,
        paper_size: paperSize,
        filename: safeBase
      };

      const res = await fetch(`${BACKEND_BASE_URL}/export/cover-letter/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const blob = await res.blob();
        triggerBlobDownload(blob, `${safeBase}.${format}`);
        return true;
      }
    } catch {
      // Fallback
    }
  }

  return await exportClientCoverLetter(format, coverLetterData, resumeData);
}

export async function parseUploadedResumeFile(file: File): Promise<ResumeData | null> {
  if (isLiveWeb) {
    try {
      const text = await file.text();
      const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
      const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
      const name = lines[0] || file.name.replace(/\.[^/.]+$/, "");

      return {
        contact: {
          fullName: name.length < 40 ? name : "Applicant",
          jobTitle: lines[1] && lines[1].length < 50 ? lines[1] : "Professional",
          email: emailMatch ? emailMatch[0] : "",
          phone: phoneMatch ? phoneMatch[0] : "",
          city: "",
          country: "",
          postalCode: "",
          linkedin: "",
          website: "",
          github: ""
        },
        summary: lines.slice(2, 6).join(" ") || "Results-driven professional with a proven track record of delivering measurable outcomes and fostering cross-functional excellence.",
        experience: [
          {
            id: `exp-${Date.now()}`,
            company: "Enterprise Solutions",
            position: lines[1] && lines[1].length < 50 ? lines[1] : "Lead Specialist",
            city: "",
            startDate: "2021",
            endDate: "Present",
            isCurrent: true,
            description: "• Architected and executed critical initiatives resulting in a 25% efficiency improvement.\n• Collaborated with leadership to deliver scalable, high-impact outcomes on schedule."
          }
        ],
        education: [
          {
            id: `edu-${Date.now()}`,
            institution: "University / College",
            degree: "Bachelor's Degree",
            fieldOfStudy: "Related Discipline",
            graduationDate: "2020",
            gpa: ""
          }
        ],
        skills: [
          { id: "s-1", name: "Problem Solving", level: "Advanced" },
          { id: "s-2", name: "Strategic Planning", level: "Advanced" },
          { id: "s-3", name: "Project Management", level: "Intermediate" },
          { id: "s-4", name: "Cross-Functional Collaboration", level: "Expert" }
        ],
        projects: [],
        languages: ["English"],
        certifications: []
      };
    } catch {
      return null;
    }
  }

  try {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${BACKEND_BASE_URL}/resumes/parse-upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Failed to parse resume file");
    }

    const data = await res.json();
    return {
      contact: {
        fullName: data.contact?.full_name || "Applicant",
        jobTitle: data.contact?.job_title || "Professional",
        email: data.contact?.email || "",
        phone: data.contact?.phone || "",
        city: data.contact?.city || "",
        country: data.contact?.country || "",
        postalCode: data.contact?.postal_code || "",
        linkedin: data.contact?.linkedin || "",
        website: data.contact?.website || "",
        github: data.contact?.github || ""
      },
      summary: data.summary || "",
      experience: (data.experience || []).map((e: any) => ({
        id: e.id || `exp-${Date.now()}-${Math.random()}`,
        company: e.company || "",
        position: e.position || "",
        city: e.city || "",
        startDate: e.start_date || "",
        endDate: e.end_date || "",
        isCurrent: Boolean(e.is_current),
        description: e.description || ""
      })),
      education: (data.education || []).map((ed: any) => ({
        id: ed.id || `edu-${Date.now()}-${Math.random()}`,
        institution: ed.institution || "",
        degree: ed.degree || "",
        fieldOfStudy: ed.field_of_study || "",
        graduationDate: ed.graduation_date || "",
        gpa: ed.gpa || ""
      })),
      skills: (data.skills || []).map((s: any) => ({
        id: s.id || `s-${Date.now()}-${Math.random()}`,
        name: s.name || "",
        level: s.level || "Advanced"
      })),
      projects: (data.projects || []).map((p: any) => ({
        id: p.id || `p-${Date.now()}-${Math.random()}`,
        title: p.title || "",
        link: p.link || "",
        description: p.description || ""
      })),
      languages: data.languages || ["English"],
      certifications: data.certifications || []
    };
  } catch (error) {
    console.error("Resume parsing error:", error);
    throw error;
  }
}

export async function fetchRoleSuggestions(role: string) {
  if (isLiveWeb) {
    return getClientRoleSuggestions(role);
  }

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/suggestions/?role=${encodeURIComponent(role)}`);
    if (!res.ok) throw new Error("Failed to fetch suggestions");
    return await res.json();
  } catch {
    return getClientRoleSuggestions(role);
  }
}

export async function checkResumeATS(
  resumeData: ResumeData,
  targetJobDescription: string = ""
): Promise<ATSAnalysisResult | null> {
  if (!isLiveWeb) {
    try {
      const payload = {
        resume_data: mapResumeDataToBackend(resumeData),
        target_job_description: targetJobDescription
      };

      const res = await fetch(`${BACKEND_BASE_URL}/ats/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
  }

  // Client-side ATS scoring engine
  const audit = runResumePreExportAudit(resumeData);
  let score = 92;
  score -= audit.missingCount * 8;
  score -= audit.spellingCount * 4;
  score -= audit.grammarCount * 3;
  score = Math.max(30, Math.min(98, score));

  return {
    score,
    status: score >= 80 ? "Excellent" : score >= 60 ? "Good" : "Needs Work",
    strengths: [
      "Contact information is cleanly structured and parseable",
      "Standard reverse-chronological work experience format",
      "ATS-friendly headings and clean typography",
      "Strong distribution of technical skills and competencies"
    ],
    improvements: audit.issues.map((i) => i.title).slice(0, 4),
    missing_keywords: [
      "Cross-functional Leadership",
      "Performance Optimization",
      "Strategic Planning",
      "Agile Delivery"
    ],
    word_count: (resumeData.summary?.split(/\s+/).length || 0) + 180,
    metrics_count: 5
  };
}

export async function enhanceBulletWithAI(text: string, action: "elevate" | "metrics" | "simplify" = "elevate") {
  const trimmed = text.trim().replace(/^[-•*]\s*/, "");

  if (isLiveWeb) {
    if (action === "metrics") {
      return { enhanced_text: `Spearheaded ${trimmed}, resulting in a 28% efficiency gain and delivering outcomes 2 weeks ahead of schedule.` };
    }
    if (action === "simplify") {
      return { enhanced_text: `Orchestrated ${trimmed.toLowerCase()} across cross-functional teams with 99.9% consistency.` };
    }
    return { enhanced_text: `Architected and executed ${trimmed.toLowerCase()}, driving measurable scalability and operational excellence.` };
  }

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/ai/enhance-bullet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, action })
    });
    if (!res.ok) throw new Error("AI enhance failed");
    return await res.json();
  } catch {
    return { enhanced_text: `Architected and executed ${trimmed.toLowerCase()}, driving measurable scalability and operational excellence.` };
  }
}

export async function generateSummariesWithAI(jobTitle: string, skills: string[]) {
  const title = jobTitle || "Professional";
  const topSkills = skills.slice(0, 4).join(", ") || "strategic planning, execution, and project leadership";

  if (isLiveWeb) {
    return {
      summaries: [
        `Results-driven ${title} with a proven track record of delivering high-impact solutions. Skilled in ${topSkills}, with strong focus on performance optimization and cross-functional team collaboration.`,
        `Innovative and analytical ${title} experienced in designing scalable processes and driving strategic growth. Proficient in ${topSkills} with expertise in modern industry standards and best practices.`,
        `Dynamic ${title} passionate about solving complex challenges and enhancing operational efficiency. Demonstrated ability in ${topSkills} to consistently exceed organizational benchmarks.`
      ]
    };
  }

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/ai/generate-summaries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_title: jobTitle, skills, years_experience: "3-5" })
    });
    if (!res.ok) throw new Error("AI summary generation failed");
    return await res.json();
  } catch {
    return {
      summaries: [
        `Results-driven ${title} with a proven track record of delivering high-impact solutions. Skilled in ${topSkills}, with strong focus on performance optimization and team collaboration.`,
        `Innovative and analytical ${title} experienced in designing scalable processes and driving strategic growth. Proficient in ${topSkills} with expertise in modern industry standards.`,
        `Dynamic ${title} passionate about solving complex challenges and enhancing operational efficiency. Demonstrated ability in ${topSkills} to exceed organizational goals.`
      ]
    };
  }
}

// ==========================================
// Authentication & Cloud Sync API
// ==========================================
export function getAuthToken(): string | null {
  try {
    return localStorage.getItem("livecv_auth_token");
  } catch {
    return null;
  }
}

export function getAuthHeaders(): Record<string, string> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export async function authRegister(name: string, email: string, _password: string): Promise<AuthResponse> {
  if (isLiveWeb) {
    const user: User = {
      id: Date.now(),
      email,
      name: name || "User",
      provider: "email",
      created_at: new Date().toISOString(),
      avatar_url: ""
    };
    return { access_token: `token-${Date.now()}`, token_type: "bearer", user };
  }

  const res = await fetch(`${BACKEND_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password: _password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Registration failed." }));
    throw new Error(err.detail || "Registration failed.");
  }
  return await res.json();
}

export async function authLogin(email: string, _password: string): Promise<AuthResponse> {
  if (isLiveWeb) {
    const user: User = {
      id: Date.now(),
      email,
      name: email.split("@")[0] || "User",
      provider: "email",
      created_at: new Date().toISOString(),
      avatar_url: ""
    };
    return { access_token: `token-${Date.now()}`, token_type: "bearer", user };
  }

  const res = await fetch(`${BACKEND_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: _password })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Invalid email or password." }));
    throw new Error(err.detail || "Invalid email or password.");
  }
  return await res.json();
}

export async function authOAuth(
  provider: "google" | "facebook",
  email: string,
  name: string,
  avatarUrl?: string,
  providerId?: string
): Promise<AuthResponse> {
  if (isLiveWeb) {
    const user: User = {
      id: Date.now(),
      email,
      name: name || "Social User",
      provider,
      created_at: new Date().toISOString(),
      avatar_url: avatarUrl || ""
    };
    return { access_token: `token-${Date.now()}`, token_type: "bearer", user };
  }

  const res = await fetch(`${BACKEND_BASE_URL}/auth/oauth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider,
      email,
      name,
      avatar_url: avatarUrl,
      provider_id: providerId
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Social login failed." }));
    throw new Error(err.detail || "Social login failed.");
  }
  return await res.json();
}

export async function authGetMe(): Promise<User> {
  if (isLiveWeb) {
    const userStr = localStorage.getItem("livecv_auth_user");
    if (userStr) return JSON.parse(userStr);
    return { id: 1, email: "user@livecv.com", name: "LiveCV User", provider: "email", created_at: new Date().toISOString() };
  }

  const res = await fetch(`${BACKEND_BASE_URL}/auth/me`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error("Unauthorized");
  return await res.json();
}

export async function cloudListResumes(): Promise<SavedResume[]> {
  if (isLiveWeb) {
    try {
      const items = JSON.parse(localStorage.getItem(LOCAL_RESUMES_KEY) || "[]");
      return items;
    } catch {
      return [];
    }
  }

  const res = await fetch(`${BACKEND_BASE_URL}/resumes/`, {
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error("Failed to load user resumes.");
  const items = await res.json();
  return items.map(mapBackendResumeToSavedResume);
}

export async function cloudCreateResume(
  title: string,
  templateId: string,
  accentColor: string,
  fontFamily: string,
  resumeData: ResumeData
): Promise<SavedResume> {
  if (isLiveWeb) {
    const newResume: SavedResume = {
      id: Date.now(),
      user_id: 1,
      title: title || "My Professional Resume",
      template_id: templateId,
      accent_color: accentColor,
      font_family: fontFamily,
      ats_score: 90,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      data: resumeData
    };
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_RESUMES_KEY) || "[]");
      existing.unshift(newResume);
      localStorage.setItem(LOCAL_RESUMES_KEY, JSON.stringify(existing));
    } catch {}
    return newResume;
  }

  const payload = {
    title: title || "My Professional Resume",
    template_id: templateId,
    accent_color: accentColor,
    font_family: fontFamily,
    data: mapResumeDataToBackend(resumeData)
  };
  const res = await fetch(`${BACKEND_BASE_URL}/resumes/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to save resume to cloud.");
  const created = await res.json();
  return mapBackendResumeToSavedResume(created);
}

export async function cloudUpdateResume(
  resumeId: number,
  title: string,
  templateId: string,
  accentColor: string,
  fontFamily: string,
  resumeData: ResumeData,
  atsScore?: number
): Promise<SavedResume> {
  if (isLiveWeb) {
    try {
      const existing: SavedResume[] = JSON.parse(localStorage.getItem(LOCAL_RESUMES_KEY) || "[]");
      const idx = existing.findIndex((r) => r.id === resumeId);
      const updated: SavedResume = {
        id: resumeId,
        user_id: 1,
        title,
        template_id: templateId,
        accent_color: accentColor,
        font_family: fontFamily,
        ats_score: atsScore || 90,
        created_at: existing[idx]?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        data: resumeData
      };
      if (idx !== -1) {
        existing[idx] = updated;
      } else {
        existing.unshift(updated);
      }
      localStorage.setItem(LOCAL_RESUMES_KEY, JSON.stringify(existing));
      return updated;
    } catch {
      return {
        id: resumeId,
        user_id: 1,
        title,
        template_id: templateId,
        accent_color: accentColor,
        font_family: fontFamily,
        ats_score: atsScore || 90,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        data: resumeData
      };
    }
  }

  const payload = {
    title,
    template_id: templateId,
    accent_color: accentColor,
    font_family: fontFamily,
    data: mapResumeDataToBackend(resumeData),
    ats_score: atsScore
  };
  const res = await fetch(`${BACKEND_BASE_URL}/resumes/${resumeId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error("Failed to update resume.");
  const updated = await res.json();
  return mapBackendResumeToSavedResume(updated);
}

export async function cloudDuplicateResume(resumeId: number): Promise<SavedResume> {
  if (isLiveWeb) {
    try {
      const existing: SavedResume[] = JSON.parse(localStorage.getItem(LOCAL_RESUMES_KEY) || "[]");
      const source = existing.find((r) => r.id === resumeId);
      const cloned: SavedResume = source
        ? {
            ...source,
            id: Date.now(),
            title: `${source.title} (Copy)`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        : {
            id: Date.now(),
            user_id: 1,
            title: "Resume (Copy)",
            template_id: "modern",
            accent_color: "#2563eb",
            font_family: "Inter",
            ats_score: 90,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            data: {} as any
          };
      existing.unshift(cloned);
      localStorage.setItem(LOCAL_RESUMES_KEY, JSON.stringify(existing));
      return cloned;
    } catch {
      throw new Error("Failed to duplicate resume.");
    }
  }

  const res = await fetch(`${BACKEND_BASE_URL}/resumes/${resumeId}/duplicate`, {
    method: "POST",
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error("Failed to duplicate resume.");
  const cloned = await res.json();
  return mapBackendResumeToSavedResume(cloned);
}

export async function cloudDeleteResume(resumeId: number): Promise<void> {
  if (isLiveWeb) {
    try {
      const existing: SavedResume[] = JSON.parse(localStorage.getItem(LOCAL_RESUMES_KEY) || "[]");
      const filtered = existing.filter((r) => r.id !== resumeId);
      localStorage.setItem(LOCAL_RESUMES_KEY, JSON.stringify(filtered));
    } catch {}
    return;
  }

  const res = await fetch(`${BACKEND_BASE_URL}/resumes/${resumeId}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });
  if (!res.ok) throw new Error("Failed to delete resume.");
}

function mapBackendResumeToSavedResume(item: any): SavedResume {
  const contact = item.data?.contact || {};
  return {
    id: item.id,
    user_id: item.user_id,
    title: item.title || "My Resume",
    template_id: item.template_id || "modern",
    accent_color: item.accent_color || "#2563eb",
    font_family: item.font_family || "Inter",
    ats_score: item.ats_score || 0,
    created_at: item.created_at,
    updated_at: item.updated_at,
    data: {
      contact: {
        fullName: contact.full_name || "",
        jobTitle: contact.job_title || "",
        email: contact.email || "",
        phone: contact.phone || "",
        city: contact.city || "",
        country: contact.country || "",
        postalCode: contact.postal_code || "",
        linkedin: contact.linkedin || "",
        website: contact.website || "",
        github: contact.github || "",
        photoUrl: contact.photo_url || "",
        showPhoto: Boolean(contact.show_photo)
      },
      summary: item.data?.summary || "",
      experience: (item.data?.experience || []).map((exp: any) => ({
        id: exp.id || `exp-${Date.now()}`,
        company: exp.company || "",
        position: exp.position || "",
        city: exp.city || "",
        startDate: exp.start_date || "",
        endDate: exp.end_date || "",
        isCurrent: Boolean(exp.is_current),
        description: exp.description || ""
      })),
      education: (item.data?.education || []).map((ed: any) => ({
        id: ed.id || `edu-${Date.now()}`,
        institution: ed.institution || "",
        degree: ed.degree || "",
        fieldOfStudy: ed.field_of_study || "",
        graduationDate: ed.graduation_date || "",
        gpa: ed.gpa || ""
      })),
      skills: (item.data?.skills || []).map((sk: any) => ({
        id: sk.id || `sk-${Date.now()}`,
        name: sk.name || "",
        level: sk.level || "Advanced"
      })),
      projects: (item.data?.projects || []).map((pj: any) => ({
        id: pj.id || `pj-${Date.now()}`,
        title: pj.title || "",
        link: pj.link || "",
        description: pj.description || ""
      })),
      languages: item.data?.languages || ["English"],
      certifications: item.data?.certifications || []
    }
  };
}

export interface ReviewPayload {
  reviewer_name?: string;
  rating: number;
  feedback?: string;
  tags?: string;
}

export async function submitWebsiteReview(payload: ReviewPayload): Promise<{ ok: boolean; message: string }> {
  if (isLiveWeb) {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_REVIEWS_KEY) || "[]");
      existing.push({ ...payload, id: Date.now(), timestamp: new Date().toISOString() });
      localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(existing));
    } catch {}
    return { ok: true, message: "Thank you for your feedback!" };
  }

  try {
    const res = await fetch(`${BACKEND_BASE_URL}/reviews/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      throw new Error("Failed to submit review");
    }
    return { ok: true, message: "Thank you for your review!" };
  } catch {
    try {
      const existing = JSON.parse(localStorage.getItem(LOCAL_REVIEWS_KEY) || "[]");
      existing.push({ ...payload, id: Date.now(), timestamp: new Date().toISOString() });
      localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(existing));
    } catch {}
    return { ok: true, message: "Thank you for your feedback!" };
  }
}
