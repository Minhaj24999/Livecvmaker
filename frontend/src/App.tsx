import { useState, useEffect } from "react";
import { useResumeStore } from "./store/useResumeStore";
import { useAuthStore } from "./store/useAuthStore";
import { getTemplateById } from "./data/templates";
import { Navbar } from "./components/navbar/Navbar";
import { PersonalSection } from "./components/editor/PersonalSection";
import { SummarySection } from "./components/editor/SummarySection";
import { ExperienceSection } from "./components/editor/ExperienceSection";
import { EducationSection } from "./components/editor/EducationSection";
import { SkillsSection } from "./components/editor/SkillsSection";
import { ProjectsSection } from "./components/editor/ProjectsSection";
import { ResumePreview } from "./components/preview/ResumePreview";
import { ATSFeedbackModal } from "./components/ats/ATSFeedbackModal";
import { ExportModal } from "./components/export/ExportModal";
import { LandingPage } from "./components/landing/LandingPage";
import { OnboardingView } from "./components/onboarding/OnboardingView";
import { CoverLetterView } from "./components/coverletter/CoverLetterView";
import { ATSScannerView } from "./components/ats/ATSScannerView";
import { TemplatesView } from "./components/templates/TemplatesView";
import { WizardStepContainer } from "./components/builder/WizardStepContainer";
import { MyResumesDashboard } from "./components/dashboard/MyResumesDashboard";
import { AuthModal } from "./components/auth/AuthModal";
import { exportResumeFile } from "./services/api";
import type { ExportFormat } from "./services/api";
import { runResumePreExportAudit } from "./utils/resumeAudit";
import type { AuditResult } from "./utils/resumeAudit";
import { PreExportAuditModal } from "./components/export/PreExportAuditModal";
import { PostExportReviewModal } from "./components/review/PostExportReviewModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit3, Download, FileText, FileType2, Loader2, Layers, User as UserIcon, Briefcase, GraduationCap, Sparkles, FolderGit2 } from "lucide-react";

const SECTION_TABS = [
  { id: "all", label: "All Sections", icon: Layers },
  { id: "personal", label: "Personal", icon: UserIcon },
  { id: "summary", label: "Summary", icon: FileText },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "projects", label: "Projects", icon: FolderGit2 },
] as const;

export function App() {
  const { currentView, builderMode, resumeData, customization, openReviewModal } = useResumeStore();
  const { initAuth } = useAuthStore();

  const [activeTab, setActiveTab] = useState<"all" | "personal" | "summary" | "experience" | "education" | "skills" | "projects">("all");
  const [isATSModalOpen, setIsATSModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [barDownloading, setBarDownloading] = useState<ExportFormat | null>(null);
  const [barAuditResult, setBarAuditResult] = useState<AuditResult | null>(null);
  const [isBarAuditOpen, setIsBarAuditOpen] = useState(false);
  const [pendingBarFormat, setPendingBarFormat] = useState<ExportFormat | null>(null);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const executeBarExport = async (fmt: ExportFormat) => {
    setBarDownloading(fmt);
    try {
      await exportResumeFile(fmt, resumeData, customization, "A4");
      setTimeout(() => {
        openReviewModal();
      }, 900);
    } catch (err: any) {
      alert(err?.message || `Failed to export ${fmt.toUpperCase()}.`);
    } finally {
      setBarDownloading(null);
    }
  };

  const handleBarExport = async (fmt: ExportFormat) => {
    const audit = runResumePreExportAudit(resumeData);
    if (audit.hasIssues) {
      setBarAuditResult(audit);
      setPendingBarFormat(fmt);
      setIsBarAuditOpen(true);
      return;
    }
    await executeBarExport(fmt);
  };

  // 1. LANDING PAGE VIEW
  if (currentView === "landing") {
    return (
      <>
        <LandingPage />
        <AuthModal />
        <PostExportReviewModal />
      </>
    );
  }

  // 2. ONBOARDING FUNNEL VIEW
  if (currentView === "onboarding") {
    return (
      <>
        <OnboardingView />
        <AuthModal />
        <PostExportReviewModal />
      </>
    );
  }

  // 3. COVER LETTER BUILDER VIEW
  if (currentView === "cover-letter") {
    return (
      <>
        <CoverLetterView />
        <AuthModal />
        <PostExportReviewModal />
      </>
    );
  }

  // 4. DEDICATED ATS SCANNER VIEW
  if (currentView === "ats-scanner") {
    return (
      <>
        <ATSScannerView />
        <AuthModal />
        <PostExportReviewModal />
      </>
    );
  }

  // 5. TEMPLATES GALLERY VIEW
  if (currentView === "templates") {
    return (
      <>
        <TemplatesView />
        <AuthModal />
        <PostExportReviewModal />
      </>
    );
  }

  // 6. MY RESUMES / CLOUD PROFILE DASHBOARD
  if (currentView === "dashboard") {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
        <Navbar
          onOpenATS={() => setIsATSModalOpen(true)}
          onOpenExport={() => setIsExportModalOpen(true)}
        />
        <MyResumesDashboard />
        <AuthModal />
        <PostExportReviewModal />
      </div>
    );
  }

  // 7. MAIN RESUME BUILDER VIEW (Wizard Mode vs Split-Screen Canvas Mode)
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        onOpenATS={() => setIsATSModalOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
      />

      {/* Mobile Switcher (Edit vs Preview) */}
      <div className="no-print lg:hidden flex border-b border-slate-200 bg-white sticky top-16 z-30">
        <button
          onClick={() => setMobileView("edit")}
          className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
            mobileView === "edit"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Edit3 className="w-4 h-4" /> Edit Content
        </button>
        <button
          onClick={() => setMobileView("preview")}
          className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition cursor-pointer ${
            mobileView === "preview"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Eye className="w-4 h-4" /> Live Preview
        </button>
      </div>

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-3 sm:p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: EDITORS (5 cols on wide screens) */}
          <section className={`no-print lg:col-span-5 ${mobileView === "preview" ? "hidden lg:block" : "block"}`}>
            {builderMode === "wizard" ? (
              <WizardStepContainer
                onOpenATS={() => setIsATSModalOpen(true)}
                onOpenExport={() => setIsExportModalOpen(true)}
              />
            ) : (
              <div className="space-y-4">
                {/* Section Navigation Tabs */}
                <div className="no-print bg-white p-2.5 sm:p-3 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center gap-2 sm:gap-2.5">
                  {SECTION_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl transition-all cursor-pointer text-[14px] md:text-[15px] font-bold ${
                          isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-500/25 scale-[1.02] border border-blue-600"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200/80"
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-slate-500"}`} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Section Editors */}
                <div className="space-y-4">
                  {(activeTab === "all" || activeTab === "personal") && <PersonalSection />}
                  {(activeTab === "all" || activeTab === "summary") && <SummarySection />}
                  {(activeTab === "all" || activeTab === "experience") && <ExperienceSection />}
                  {(activeTab === "all" || activeTab === "education") && <EducationSection />}
                  {(activeTab === "all" || activeTab === "skills") && <SkillsSection />}
                  {(activeTab === "all" || activeTab === "projects") && <ProjectsSection />}
                </div>
              </div>
            )}
          </section>

          {/* RIGHT COLUMN: LIVE CANVAS PREVIEW (7 cols on wide screens) */}
          <section
            className={`print-preview-section lg:col-span-7 ${
              mobileView === "edit" ? "hidden lg:block" : "block"
            } lg:sticky lg:top-24`}
          >
            <div className="no-print mb-2 flex flex-wrap items-center justify-between gap-2 text-xs md:text-sm text-slate-500 px-2">
              <span className="font-bold text-slate-700 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Live Canvas:</span>
                <Badge variant="outline" className="px-2.5 py-1 rounded-lg bg-white border-slate-200 text-slate-800 font-extrabold text-xs shadow-2xs">
                  {getTemplateById(customization.templateId).name}
                </Badge>
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={barDownloading !== null}
                  onClick={() => handleBarExport("pdf")}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 text-red-700 hover:text-red-800 border-slate-200 hover:border-red-200 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer h-7"
                >
                  {barDownloading === "pdf" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
                  <span>PDF</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={barDownloading !== null}
                  onClick={() => handleBarExport("docx")}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 text-blue-700 hover:text-blue-800 border-slate-200 hover:border-blue-200 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer h-7"
                >
                  {barDownloading === "docx" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileType2 className="w-3.5 h-3.5" />}
                  <span>Word</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={barDownloading !== null}
                  onClick={() => handleBarExport("txt")}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border-slate-200 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer h-7"
                >
                  {barDownloading === "txt" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span>TXT</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsExportModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white font-bold text-xs transition shadow-2xs cursor-pointer h-7"
                >
                  More...
                </Button>
              </div>
            </div>
            
            {/* The Resume Preview Sheet */}
            <ResumePreview />
          </section>
        </div>
      </main>

      {/* ATS Modal */}
      <ATSFeedbackModal
        isOpen={isATSModalOpen}
        onClose={() => setIsATSModalOpen(false)}
      />

      {/* Export Center Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />

      {/* Canvas Bar Pre-Export Quality Audit Modal */}
      <PreExportAuditModal
        isOpen={isBarAuditOpen}
        onClose={() => setIsBarAuditOpen(false)}
        auditResult={barAuditResult}
        pendingFormat={pendingBarFormat || "pdf"}
        onProceedExport={(fmt) => {
          setIsBarAuditOpen(false);
          executeBarExport(fmt || pendingBarFormat || "pdf");
        }}
      />

      {/* Global Auth Modal */}
      <AuthModal />

      {/* Post Export Humanized Review Modal */}
      <PostExportReviewModal />
    </div>
  );
}

export default App;
