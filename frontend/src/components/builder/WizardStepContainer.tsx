import React, { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { PersonalSection } from "../editor/PersonalSection";
import { SummarySection } from "../editor/SummarySection";
import { ExperienceSection } from "../editor/ExperienceSection";
import { EducationSection } from "../editor/EducationSection";
import { SkillsSection } from "../editor/SkillsSection";
import { ProjectsSection } from "../editor/ProjectsSection";
import { exportResumeFile } from "../../services/api";
import type { ExportFormat } from "../../services/api";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  FileText,
  FileType2,
  Download,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";
import type { WizardStep } from "../../types/resume";

const STEPS: { id: WizardStep; label: string; number: number }[] = [
  { id: "contact", label: "Contact", number: 1 },
  { id: "experience", label: "Experience", number: 2 },
  { id: "education", label: "Education", number: 3 },
  { id: "skills", label: "Skills", number: 4 },
  { id: "summary", label: "Summary", number: 5 },
  { id: "projects", label: "Projects & Extras", number: 6 },
  { id: "finalize", label: "Finalize & Export", number: 7 }
];

interface WizardContainerProps {
  onOpenATS: () => void;
  onOpenExport: () => void;
}

export const WizardStepContainer: React.FC<WizardContainerProps> = ({ onOpenATS, onOpenExport }) => {
  const { wizardStep, setWizardStep, atsResult, resumeData, customization, openReviewModal } = useResumeStore();
  const [downloadingFmt, setDownloadingFmt] = useState<ExportFormat | null>(null);

  const currentIndex = STEPS.findIndex((s) => s.id === wizardStep);

  const goNext = () => {
    if (currentIndex < STEPS.length - 1) {
      setWizardStep(STEPS[currentIndex + 1].id);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setWizardStep(STEPS[currentIndex - 1].id);
    }
  };

  const handleDirectDownload = async (fmt: ExportFormat) => {
    setDownloadingFmt(fmt);
    try {
      await exportResumeFile(fmt, resumeData, customization, "A4");
      setTimeout(() => {
        openReviewModal();
      }, 900);
    } catch (err: any) {
      alert(err?.message || `Failed to export ${fmt.toUpperCase()}.`);
    } finally {
      setDownloadingFmt(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Wizard Step Progress Tracker */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-sm font-bold uppercase tracking-wider text-slate-600">
            Step {currentIndex + 1} of {STEPS.length}: <span className="text-blue-600 font-extrabold">{STEPS[currentIndex].label}</span>
          </span>
          <span className="text-sm font-bold text-slate-500">
            {Math.round(((currentIndex + 1) / STEPS.length) * 100)}% Complete
          </span>
        </div>

        {/* Progress Bar Track */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-blue-600 to-indigo-600 h-full rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        {/* Step Navigation Pills */}
        <div className="flex items-center justify-between mt-4 overflow-x-auto gap-2 scrollbar-none pb-1">
          {STEPS.map((s, idx) => {
            const isCompleted = idx < currentIndex;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={s.id}
                onClick={() => setWizardStep(s.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition whitespace-nowrap text-[14px] md:text-[15px] font-bold cursor-pointer ${
                  isCurrent
                    ? "bg-blue-50 text-blue-700 font-extrabold border border-blue-300 shadow-2xs"
                    : isCompleted
                    ? "bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span>{s.number}. {s.label}</span>
                {isCompleted && <span className="text-emerald-600 font-black">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="transition-all duration-200">
        {wizardStep === "contact" && <PersonalSection />}
        {wizardStep === "experience" && <ExperienceSection />}
        {wizardStep === "education" && <EducationSection />}
        {wizardStep === "skills" && <SkillsSection />}
        {wizardStep === "summary" && <SummarySection />}
        {wizardStep === "projects" && <ProjectsSection />}
        {wizardStep === "finalize" && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-slate-900">Your Resume is Ready!</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Download your CV in your preferred format right away — PDF, Microsoft Word (.docx), Plain Text (.txt), RTF, HTML, or Markdown.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 max-w-md mx-auto flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800">
                  ATS Score: {atsResult ? `${atsResult.score}/100` : "Audit Ready"}
                </span>
              </div>
              <button
                onClick={onOpenATS}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Run Scan
              </button>
            </div>

            {/* Direct Multi-Format Download Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto pt-2">
              <button
                type="button"
                disabled={downloadingFmt !== null}
                onClick={() => handleDirectDownload("pdf")}
                className="px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-md shadow-red-500/20 disabled:opacity-60"
              >
                {downloadingFmt === "pdf" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                <span>PDF (.pdf)</span>
              </button>

              <button
                type="button"
                disabled={downloadingFmt !== null}
                onClick={() => handleDirectDownload("docx")}
                className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 disabled:opacity-60"
              >
                {downloadingFmt === "docx" ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileType2 className="w-4 h-4" />}
                <span>Word (.docx)</span>
              </button>

              <button
                type="button"
                disabled={downloadingFmt !== null}
                onClick={() => handleDirectDownload("txt")}
                className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-md disabled:opacity-60"
              >
                {downloadingFmt === "txt" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                <span>Text (.txt)</span>
              </button>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenExport}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>More Formats & Settings (RTF, HTML, Markdown, Paper Size, Print)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Step Navigation Controls (Back & Next) */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={goPrev}
          disabled={currentIndex === 0}
          className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed text-slate-700 font-bold text-sm transition flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous Step</span>
        </button>

        {currentIndex < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition flex items-center gap-2 shadow-md shadow-blue-500/20 cursor-pointer"
          >
            <span>Next: {STEPS[currentIndex + 1].label}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenExport}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition flex items-center gap-2 shadow-md shadow-emerald-500/20 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Open Export Center</span>
          </button>
        )}
      </div>
    </div>
  );
};
