import { create } from "zustand";
import { getTemplateById } from "../data/templates";
import { isValidHex } from "../utils/colorUtils";
import type { 
  ResumeData, 
  CustomizationSettings, 
  ATSAnalysisResult, 
  ExperienceItem, 
  EducationItem, 
  SkillItem, 
  ProjectItem,
  CoverLetterData,
  AppView,
  WizardStep
} from "../types/resume";

interface ResumeStore {
  // Navigation & View State
  currentView: AppView;
  builderMode: "canvas" | "wizard";
  wizardStep: WizardStep;
  experienceLevel: string;

  // Data
  resumeData: ResumeData;
  coverLetterData: CoverLetterData;
  customization: CustomizationSettings;
  atsResult: ATSAnalysisResult | null;
  activeSection: string;
  isSaving: boolean;
  isReviewModalOpen: boolean;
  
  // Navigation Actions
  setCurrentView: (view: AppView) => void;
  setBuilderMode: (mode: "canvas" | "wizard") => void;
  setWizardStep: (step: WizardStep) => void;
  setExperienceLevel: (level: string) => void;
  openReviewModal: () => void;
  closeReviewModal: () => void;

  // Resume Data Actions
  setActiveSection: (section: string) => void;
  updateContact: (field: keyof ResumeData["contact"], value: any) => void;
  updateSummary: (summary: string) => void;
  setResumeData: (data: ResumeData) => void;
  
  // Experience
  addExperience: () => void;
  updateExperience: (id: string, updates: Partial<ExperienceItem>) => void;
  removeExperience: (id: string) => void;
  
  // Education
  addEducation: () => void;
  updateEducation: (id: string, updates: Partial<EducationItem>) => void;
  removeEducation: (id: string) => void;
  
  // Skills
  addSkill: (name: string, level?: SkillItem["level"]) => void;
  removeSkill: (id: string) => void;
  
  // Projects
  addProject: () => void;
  updateProject: (id: string, updates: Partial<ProjectItem>) => void;
  removeProject: (id: string) => void;

  // Certifications & Languages
  addCertification: (cert: string) => void;
  removeCertification: (index: number) => void;
  addLanguage: (lang: string) => void;
  removeLanguage: (index: number) => void;
  
  // Customization
  setTemplate: (templateId: CustomizationSettings["templateId"], accentColor?: string) => void;
  setAccentColor: (color: string) => void;
  setFontFamily: (font: string) => void;
  setSpacing: (spacing: CustomizationSettings["spacing"]) => void;
  
  // Cover Letter
  updateCoverLetter: (field: keyof CoverLetterData, value: string) => void;

  // ATS
  setATSResult: (result: ATSAnalysisResult | null) => void;
  loadSampleData: () => void;
}

export const INITIAL_SAMPLE_RESUME: ResumeData = {
  contact: {
    fullName: "Oliver Bennett",
    jobTitle: "Senior Full Stack Engineer",
    email: "oliver.bennett@example.com",
    phone: "+44 20 7946 0958",
    city: "London",
    country: "United Kingdom",
    postalCode: "EC2A 4NE",
    linkedin: "linkedin.com/in/oliverbennett",
    website: "oliverbennett.dev",
    github: "github.com/oliverbennett",
    photoUrl: "",
    showPhoto: false
  },
  summary: "Results-driven Software Engineer with 6+ years of experience in designing and building high-performance web applications using React, TypeScript, and Python. Proven expertise in microservices architecture, cloud deployment, and optimizing ATS-ready systems. Passionate about scalable software and developer productivity.",
  experience: [
    {
      id: "exp-1",
      company: "FinScale Systems",
      position: "Lead Frontend Engineer",
      city: "London",
      startDate: "2023-01",
      endDate: "Present",
      isCurrent: true,
      description: "• Architected high-traffic web dashboard serving 180,000+ monthly active users with 99.95% uptime.\n• Reduced frontend bundle sizes by 38% through route code-splitting and asset optimization.\n• Led a 6-developer engineering team across 2-week Agile sprints, delivering 14 major product features."
    },
    {
      id: "exp-2",
      company: "CloudBridge UK",
      position: "Full Stack Developer",
      city: "Manchester",
      startDate: "2020-07",
      endDate: "2022-12",
      isCurrent: false,
      description: "• Engineered 15+ RESTful microservice APIs in FastAPI and PostgreSQL handling 2M+ daily requests.\n• Integrated automated CI/CD deployment pipelines with GitHub Actions, cutting release cycles by 50%.\n• Designed accessible and responsive user interfaces conforming to WCAG 2.1 AA standards."
    }
  ],
  education: [
    {
      id: "edu-1",
      institution: "University of Manchester",
      degree: "Bachelor of Science (Hons)",
      fieldOfStudy: "Computer Science",
      graduationDate: "2020",
      gpa: "First-Class Honours"
    }
  ],
  skills: [
    { id: "s-1", name: "React.js", level: "Expert" },
    { id: "s-2", name: "TypeScript", level: "Advanced" },
    { id: "s-3", name: "Python / FastAPI", level: "Advanced" },
    { id: "s-4", name: "Tailwind CSS", level: "Expert" },
    { id: "s-5", name: "PostgreSQL", level: "Intermediate" },
    { id: "s-6", name: "Docker & AWS", level: "Intermediate" },
    { id: "s-7", name: "REST APIs", level: "Advanced" },
    { id: "s-8", name: "Git & CI/CD", level: "Expert" }
  ],
  projects: [
    {
      id: "p-1",
      title: "CloudMetrics Real-Time Profiler",
      link: "https://github.com/oliverbennett/cloudmetrics",
      description: "Built an open-source real-time ATS scoring web app with instant keyword analysis and PDF generation."
    }
  ],
  languages: ["English (Native)", "French (Conversational)"],
  certifications: ["AWS Certified Solutions Architect", "Meta Frontend Developer Professional"]
};

const INITIAL_COVER_LETTER: CoverLetterData = {
  recipientName: "Sarah Jenkins",
  recipientTitle: "Hiring Manager",
  companyName: "Acme Technology Corp",
  companyAddress: "100 Innovation Way, San Francisco, CA",
  letterDate: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
  subject: "Application for Senior Full Stack Engineer Role",
  salutation: "Dear Ms. Jenkins,",
  openingParagraph: "I am writing to express my enthusiastic interest in the Senior Full Stack Engineer position at Acme Technology Corp. With over five years of dedicated experience architecting scalable React frontends and robust Python backends, I am excited about the opportunity to contribute to your engineering team's mission.",
  bodyParagraph: "In my recent role at TechNova Solutions, I spearheaded the development of our flagship enterprise web platform serving over 150,000 monthly active users. By optimizing application architectures and introducing automated CI/CD testing pipelines, I reduced release cycles by 50% while sustaining 99.9% production uptime. My technical toolkit centers on TypeScript, React, and FastAPI, combined with a keen commitment to clean code and cross-functional team mentorship.",
  closingParagraph: "Acme's innovative product roadmap and engineering culture strongly resonate with my professional values. I would welcome the opportunity to discuss how my technical leadership and background can accelerate your upcoming milestones. Thank you for your time and consideration.",
  signoff: "Sincerely,"
};

const STORAGE_KEY = "livecv_saved_state_v4";
const CUSTOMIZATION_STORAGE_KEY = "livecv_customization_v4";

const DEFAULT_CUSTOMIZATION: CustomizationSettings = {
  templateId: "modern",
  accentColor: "#2563eb",
  fontFamily: "Inter",
  fontSize: "base",
  spacing: "normal"
};

const getSavedData = (): ResumeData => {
  try {
    // Purge old storage keys to ensure user privacy and fresh clean start
    if (typeof window !== "undefined" && window.localStorage) {
      localStorage.removeItem("livecv_saved_state_v1");
      localStorage.removeItem("livecv_saved_state_v2");
      localStorage.removeItem("livecv_saved_state_v3");
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Privacy safeguard: if previously saved data had personal user identifiers, reset to clean profile
      if (
        parsed?.contact?.fullName?.includes("Tahmid") ||
        parsed?.contact?.city?.includes("Dhaka") ||
        parsed?.contact?.country?.includes("Bangladesh")
      ) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SAMPLE_RESUME));
        return INITIAL_SAMPLE_RESUME;
      }
      return parsed;
    }
  } catch (e) {
    console.error("Failed to load saved state", e);
  }
  return INITIAL_SAMPLE_RESUME;
};

const getSavedCustomization = (): CustomizationSettings => {
  try {
    const raw = localStorage.getItem(CUSTOMIZATION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const tmpl = getTemplateById(parsed?.templateId);
      return {
        ...DEFAULT_CUSTOMIZATION,
        ...parsed,
        templateId: tmpl.id,
        accentColor:
          typeof parsed?.accentColor === "string" && isValidHex(parsed.accentColor)
            ? parsed.accentColor
            : tmpl.defaultColor,
      };
    }
  } catch (e) {
    console.error("Failed to load customization state", e);
  }
  return DEFAULT_CUSTOMIZATION;
};

const saveCustomization = (next: CustomizationSettings) => {
  try {
    localStorage.setItem(CUSTOMIZATION_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
};

const saveResumeData = (next: ResumeData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.warn("Storage quota exceeded or storage unavailable; keeping state in memory", err);
  }
};

const getInitialView = (): AppView => {
  if (typeof window !== "undefined") {
    try {
      const params = new URLSearchParams(window.location.search);
      const v = params.get("view") as AppView;
      if (v && ["landing", "builder", "dashboard", "cover-letter", "ats-scanner", "templates", "onboarding"].includes(v)) {
        return v;
      }
    } catch {
      // Ignore
    }
  }
  return "landing";
};

export const useResumeStore = create<ResumeStore>((set) => ({
  currentView: getInitialView(), // Start with Landing Page or URL param
  builderMode: "canvas",
  wizardStep: "contact",
  experienceLevel: "3-5",

  resumeData: getSavedData(),
  coverLetterData: INITIAL_COVER_LETTER,
  customization: getSavedCustomization(),
  atsResult: null,
  activeSection: "contact",
  isSaving: false,
  isReviewModalOpen: false,

  setCurrentView: (view) => set({ currentView: view }),
  setBuilderMode: (mode) => set({ builderMode: mode }),
  setWizardStep: (step) => set({ wizardStep: step }),
  setExperienceLevel: (level) => set({ experienceLevel: level }),
  openReviewModal: () => set({ isReviewModalOpen: true }),
  closeReviewModal: () => set({ isReviewModalOpen: false }),

  setActiveSection: (section) => set({ activeSection: section }),

  updateContact: (field, value) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        contact: { ...state.resumeData.contact, [field]: value }
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  updateSummary: (summary) => {
    set((state) => {
      const nextData = { ...state.resumeData, summary };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  setResumeData: (data) => {
    saveResumeData(data);
    set({ resumeData: data });
  },

  addExperience: () => {
    set((state) => {
      const newExp: ExperienceItem = {
        id: `exp-${Date.now()}`,
        company: "",
        position: "",
        city: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        description: ""
      };
      const nextData = {
        ...state.resumeData,
        experience: [newExp, ...state.resumeData.experience]
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  updateExperience: (id, updates) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        experience: state.resumeData.experience.map((e) =>
          e.id === id ? { ...e, ...updates } : e
        )
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  removeExperience: (id) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        experience: state.resumeData.experience.filter((e) => e.id !== id)
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  addEducation: () => {
    set((state) => {
      const newEdu: EducationItem = {
        id: `edu-${Date.now()}`,
        institution: "",
        degree: "",
        fieldOfStudy: "",
        graduationDate: "",
        gpa: ""
      };
      const nextData = {
        ...state.resumeData,
        education: [newEdu, ...state.resumeData.education]
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  updateEducation: (id, updates) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        education: state.resumeData.education.map((e) =>
          e.id === id ? { ...e, ...updates } : e
        )
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  removeEducation: (id) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        education: state.resumeData.education.filter((e) => e.id !== id)
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  addSkill: (name, level = "Intermediate") => {
    set((state) => {
      if (state.resumeData.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
        return state;
      }
      const newSkill: SkillItem = {
        id: `skill-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name,
        level
      };
      const nextData = {
        ...state.resumeData,
        skills: [...state.resumeData.skills, newSkill]
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  removeSkill: (id) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        skills: state.resumeData.skills.filter((s) => s.id !== id)
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  addProject: () => {
    set((state) => {
      const newProj: ProjectItem = {
        id: `proj-${Date.now()}`,
        title: "",
        link: "",
        description: ""
      };
      const nextData = {
        ...state.resumeData,
        projects: [...state.resumeData.projects, newProj]
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  updateProject: (id, updates) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        projects: state.resumeData.projects.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        )
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  removeProject: (id) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        projects: state.resumeData.projects.filter((p) => p.id !== id)
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  addCertification: (cert) => {
    set((state) => {
      if (!cert.trim()) return state;
      const nextData = {
        ...state.resumeData,
        certifications: [...(state.resumeData.certifications || []), cert.trim()]
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  removeCertification: (index) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        certifications: (state.resumeData.certifications || []).filter((_, i) => i !== index)
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  addLanguage: (lang) => {
    set((state) => {
      if (!lang.trim()) return state;
      const nextData = {
        ...state.resumeData,
        languages: [...(state.resumeData.languages || []), lang.trim()]
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  removeLanguage: (index) => {
    set((state) => {
      const nextData = {
        ...state.resumeData,
        languages: (state.resumeData.languages || []).filter((_, i) => i !== index)
      };
      saveResumeData(nextData);
      return { resumeData: nextData };
    });
  },

  setTemplate: (templateId, accentColor) =>
    set((state) => {
      const tmpl = getTemplateById(templateId);
      const next: CustomizationSettings = {
        ...state.customization,
        templateId: tmpl.id,
        accentColor: accentColor ?? state.customization.accentColor,
      };
      saveCustomization(next);
      return { customization: next };
    }),

  setAccentColor: (accentColor) =>
    set((state) => {
      const next = { ...state.customization, accentColor };
      saveCustomization(next);
      return { customization: next };
    }),

  setFontFamily: (fontFamily) =>
    set((state) => {
      const next = { ...state.customization, fontFamily };
      saveCustomization(next);
      return { customization: next };
    }),

  setSpacing: (spacing) =>
    set((state) => {
      const next = { ...state.customization, spacing };
      saveCustomization(next);
      return { customization: next };
    }),

  updateCoverLetter: (field, value) => {
    set((state) => ({
      coverLetterData: { ...state.coverLetterData, [field]: value }
    }));
  },

  setATSResult: (atsResult) => set({ atsResult }),

  loadSampleData: () => {
    saveResumeData(INITIAL_SAMPLE_RESUME);
    set({ resumeData: INITIAL_SAMPLE_RESUME });
  }
}));
