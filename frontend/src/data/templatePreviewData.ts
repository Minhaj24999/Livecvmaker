import type { ResumeData } from "../types/resume";
import gentleman1 from "../assets/gentleman-1.jpg";
import gentleman2 from "../assets/gentleman-2.jpg";
import gentleman3 from "../assets/gentleman-3.jpg";

export const GENTLEMAN_AVATARS = [gentleman1, gentleman2, gentleman3];

/**
 * Privacy-safe generic sample profile used exclusively for CV template previews
 * (Landing showcase, Onboarding picker, Templates Gallery, and Quick Switcher).
 * Uses handsome British gentleman corporate studio portraits.
 * Never mixes the user's personal uploaded photo or private resume details into
 * template showcase cards.
 */
export const TEMPLATE_PREVIEW_RESUME: ResumeData = {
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
    photoUrl: gentleman1,
    showPhoto: true,
  },
  summary:
    "Results-driven Software Engineer with 6+ years of experience designing and scaling high-performance web applications using React, TypeScript, and Python. Proven expertise in cloud architecture, developer productivity, and clean ATS-ready engineering systems.",
  experience: [
    {
      id: "preview-exp-1",
      company: "FinScale Systems",
      position: "Lead Frontend Engineer",
      city: "London",
      startDate: "2023-01",
      endDate: "Present",
      isCurrent: true,
      description:
        "• Architected a high-traffic analytics platform serving 180,000+ monthly active users with 99.95% uptime.\n• Reduced frontend bundle size by 38% through route-level code splitting and asset optimization.\n• Mentored a 6-engineer squad across Agile sprints, shipping 14 major customer-facing releases.",
    },
    {
      id: "preview-exp-2",
      company: "CloudBridge UK",
      position: "Full Stack Developer",
      city: "Manchester",
      startDate: "2020-07",
      endDate: "2022-12",
      isCurrent: false,
      description:
        "• Built 15+ RESTful microservice APIs in FastAPI and PostgreSQL processing 2M+ daily requests.\n• Automated CI/CD pipelines with GitHub Actions, cutting production release cycles by 50%.\n• Delivered accessible, responsive web interfaces compliant with WCAG 2.1 AA standards.",
    },
  ],
  education: [
    {
      id: "preview-edu-1",
      institution: "University of Manchester",
      degree: "Bachelor of Science (Hons)",
      fieldOfStudy: "Computer Science",
      graduationDate: "2020",
      gpa: "First-Class Honours",
    },
  ],
  skills: [
    { id: "ps-1", name: "React.js", level: "Expert" },
    { id: "ps-2", name: "TypeScript", level: "Advanced" },
    { id: "ps-3", name: "Python / FastAPI", level: "Advanced" },
    { id: "ps-4", name: "Tailwind CSS", level: "Expert" },
    { id: "ps-5", name: "PostgreSQL", level: "Intermediate" },
    { id: "ps-6", name: "Docker & AWS", level: "Intermediate" },
    { id: "ps-7", name: "REST APIs", level: "Advanced" },
    { id: "ps-8", name: "Git & CI/CD", level: "Expert" },
  ],
  projects: [
    {
      id: "preview-proj-1",
      title: "CloudMetrics Real-Time Profiler",
      link: "https://github.com/oliverbennett/cloudmetrics",
      description:
        "Created an open-source latency profiler and dashboard with live trace inspection and automated PDF reporting.",
    },
  ],
  languages: ["English (Native)", "French (Conversational)"],
  certifications: [
    "AWS Certified Solutions Architect",
    "Meta Frontend Developer Professional",
  ],
};

/**
 * Returns a privacy-safe preview resume with a handsome British gentleman portrait,
 * rotating deterministically across available gentleman headshots per template.
 */
export function getTemplatePreviewResume(templateId?: string): ResumeData {
  if (!templateId) return TEMPLATE_PREVIEW_RESUME;
  let hash = 0;
  for (let i = 0; i < templateId.length; i++) {
    hash = (hash * 31 + templateId.charCodeAt(i)) >>> 0;
  }
  const avatar = GENTLEMAN_AVATARS[hash % GENTLEMAN_AVATARS.length];
  return {
    ...TEMPLATE_PREVIEW_RESUME,
    contact: {
      ...TEMPLATE_PREVIEW_RESUME.contact,
      photoUrl: avatar,
    },
  };
}
