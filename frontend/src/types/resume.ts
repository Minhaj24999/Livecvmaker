export interface ContactInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  postalCode?: string;
  linkedin?: string;
  website?: string;
  github?: string;
  photoUrl?: string; // Optional avatar photo
  showPhoto?: boolean;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  city: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationDate: string;
  gpa?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Expert";
}

export interface ProjectItem {
  id: string;
  title: string;
  link?: string;
  description: string;
}

export interface ResumeData {
  contact: ContactInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  languages: string[];
  certifications: string[];
}

export type TemplateId = string;

export interface CustomizationSettings {
  templateId: TemplateId;
  accentColor: string;
  fontFamily: string;
  fontSize: "sm" | "base" | "lg";
  spacing: "compact" | "normal" | "relaxed";
}

export interface ATSAnalysisResult {
  score: number;
  status: "Needs Work" | "Good" | "Excellent";
  strengths: string[];
  improvements: string[];
  missing_keywords: string[];
  word_count: number;
  metrics_count: number;
}

export interface CoverLetterData {
  recipientName: string;
  recipientTitle: string;
  companyName: string;
  companyAddress: string;
  letterDate: string;
  subject: string;
  salutation: string;
  openingParagraph: string;
  bodyParagraph: string;
  closingParagraph: string;
  signoff: string;
}

export type AppView = 
  | "landing" 
  | "onboarding" 
  | "builder" 
  | "cover-letter" 
  | "ats-scanner" 
  | "templates"
  | "dashboard";

export type WizardStep = 
  | "contact" 
  | "experience" 
  | "education" 
  | "skills" 
  | "summary" 
  | "projects" 
  | "finalize";
