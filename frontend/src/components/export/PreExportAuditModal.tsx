import React, { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import {
  X,
  Check,
  ArrowRight,
  Sparkles,
  Edit3,
  Download,
  CheckCircle2
} from "lucide-react";
import type { AuditIssue, AuditResult } from "../../utils/resumeAudit";
import { applyIssueCorrectionToResume } from "../../utils/resumeAudit";
import type { ExportFormat } from "../../services/api";

interface PreExportAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditResult: AuditResult | null;
  onProceedExport: (format?: ExportFormat) => void;
  pendingFormat?: ExportFormat | null;
}

export const PreExportAuditModal: React.FC<PreExportAuditModalProps> = ({
  isOpen,
  onClose,
  auditResult,
  onProceedExport,
  pendingFormat = "pdf"
}) => {
  const { resumeData, setResumeData, setCurrentView } = useResumeStore();
  const [activeTab, setActiveTab] = useState<"all" | "missing_info" | "spelling" | "grammar">("all");
  const [appliedIssueIds, setAppliedIssueIds] = useState<Set<string>>(new Set());

  if (!isOpen || !auditResult) return null;

  // Filter issues based on active tab and exclude already applied ones
  const activeIssues = auditResult.issues.filter((issue) => {
    if (appliedIssueIds.has(issue.id)) return false;
    if (activeTab === "all") return true;
    return issue.type === activeTab;
  });

  const remainingMissing = auditResult.issues.filter(
    (i) => i.type === "missing_info" && !appliedIssueIds.has(i.id)
  ).length;
  const remainingSpelling = auditResult.issues.filter(
    (i) => i.type === "spelling" && !appliedIssueIds.has(i.id)
  ).length;
  const remainingGrammar = auditResult.issues.filter(
    (i) => i.type === "grammar" && !appliedIssueIds.has(i.id)
  ).length;

  const totalRemaining = remainingMissing + remainingSpelling + remainingGrammar;

  const handleApplySingleCorrection = (issue: AuditIssue) => {
    const updated = applyIssueCorrectionToResume(resumeData, issue);
    setResumeData(updated);
    setAppliedIssueIds((prev) => new Set(prev).add(issue.id));
  };

  const handleApplyAllCorrections = () => {
    let updated = { ...resumeData };
    const fixableIssues = auditResult.issues.filter(
      (i) => (i.type === "spelling" || i.type === "grammar") && !appliedIssueIds.has(i.id)
    );

    const nextApplied = new Set(appliedIssueIds);
    for (const issue of fixableIssues) {
      updated = applyIssueCorrectionToResume(updated, issue);
      nextApplied.add(issue.id);
    }

    setResumeData(updated);
    setAppliedIssueIds(nextApplied);
  };

  const handleJumpToEditor = () => {
    onClose();
    setCurrentView("builder");
  };

  const handleExportAnyway = () => {
    onClose();
    onProceedExport(pendingFormat || "pdf");
  };

  const formatLabel = (pendingFormat || "pdf").toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]">
        
        {/* Clean, Human Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Pre-Export Review
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {formatLabel} Export
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">
              Review Your Resume
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              We spotted a few missing details and suggested improvements before you download.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Minimal Tab Bar */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center gap-1.5 text-xs overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "all"
                ? "bg-white text-slate-900 font-semibold shadow-xs border border-slate-200/80"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <span>All</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-bold">
              {totalRemaining}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("missing_info")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "missing_info"
                ? "bg-white text-slate-900 font-semibold shadow-xs border border-slate-200/80"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <span>Missing Details</span>
            {remainingMissing > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 font-bold">
                {remainingMissing}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("spelling")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "spelling"
                ? "bg-white text-slate-900 font-semibold shadow-xs border border-slate-200/80"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <span>Spelling</span>
            {remainingSpelling > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 font-bold">
                {remainingSpelling}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("grammar")}
            className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === "grammar"
                ? "bg-white text-slate-900 font-semibold shadow-xs border border-slate-200/80"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <span>Grammar &amp; Phrasing</span>
            {remainingGrammar > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 font-bold">
                {remainingGrammar}
              </span>
            )}
          </button>
        </div>

        {/* Scrollable Issue List */}
        <div className="p-5 overflow-y-auto space-y-2.5 grow">
          {activeIssues.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <h4 className="text-sm font-semibold text-slate-800">
                No issues in this category
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Everything looks clean. You are ready to export your {formatLabel}.
              </p>
            </div>
          ) : (
            activeIssues.map((issue) => {
              if (issue.type === "missing_info") {
                return (
                  <div
                    key={issue.id}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition flex items-start justify-between gap-3 bg-white"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          Missing Detail
                        </span>
                        <h4 className="text-xs font-bold text-slate-900">
                          {issue.title}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-normal">
                        {issue.description}
                      </p>
                    </div>

                    <button
                      onClick={handleJumpToEditor}
                      className="shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3 text-slate-500" />
                      <span>Edit</span>
                    </button>
                  </div>
                );
              }

              if (issue.type === "spelling") {
                return (
                  <div
                    key={issue.id}
                    className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition space-y-2 bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          Spelling
                        </span>
                        <span className="text-xs font-semibold text-slate-700 capitalize">
                          {issue.section}
                        </span>
                      </div>

                      <button
                        onClick={() => handleApplySingleCorrection(issue)}
                        className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Fix</span>
                      </button>
                    </div>

                    {issue.contextSentence && (
                      <p className="text-xs text-slate-600 italic">
                        "{issue.contextSentence}"
                      </p>
                    )}

                    <div className="flex items-center gap-2 text-xs">
                      <span className="line-through text-slate-500 px-1.5 py-0.5 rounded bg-slate-100 font-mono">
                        {issue.originalText}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span className="text-slate-900 font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                        {issue.suggestedText}
                      </span>
                    </div>
                  </div>
                );
              }

              // Grammar / Action Verb Phrasing
              return (
                <div
                  key={issue.id}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition space-y-2 bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                        Grammar &amp; Style
                      </span>
                      <span className="text-xs font-semibold text-slate-700 capitalize">
                        {issue.section}
                      </span>
                    </div>

                    <button
                      onClick={() => handleApplySingleCorrection(issue)}
                      className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Apply</span>
                    </button>
                  </div>

                  <p className="text-xs text-slate-600">
                    {issue.description}
                  </p>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="line-through text-slate-500 px-1.5 py-0.5 rounded bg-slate-100">
                      {issue.originalText}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                    <span className="text-blue-900 font-semibold px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200">
                      {issue.suggestedText}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Clean, Normal Human Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={handleJumpToEditor}
            className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-300 transition cursor-pointer"
          >
            Back to Editor
          </button>

          <div className="flex items-center gap-2">
            {(remainingSpelling > 0 || remainingGrammar > 0) && (
              <button
                onClick={handleApplyAllCorrections}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-300 transition cursor-pointer"
              >
                Fix All ({remainingSpelling + remainingGrammar})
              </button>
            )}

            <button
              onClick={handleExportAnyway}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Anyway</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
