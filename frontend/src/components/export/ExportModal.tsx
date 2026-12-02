import React, { useState, useEffect } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { exportResumeFile } from "../../services/api";
import type { ExportFormat } from "../../services/api";
import { runResumePreExportAudit } from "../../utils/resumeAudit";
import type { AuditResult } from "../../utils/resumeAudit";
import { PreExportAuditModal } from "./PreExportAuditModal";
import {
  X,
  Download,
  Printer,
  FileText,
  FileCode2,
  FileType2,
  Globe,
  FileJson,
  Upload,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose }) => {
  const { resumeData, setResumeData, customization, openReviewModal } = useResumeStore();

  const defaultName = `${(resumeData.contact.fullName || "My").trim().replace(/\s+/g, "_")}_Resume`;
  const [filename, setFilename] = useState(defaultName);
  const [paperSize, setPaperSize] = useState<"A4" | "LETTER">("A4");
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [downloadedKey, setDownloadedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [pendingFormat, setPendingFormat] = useState<ExportFormat | "print" | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFilename(`${(resumeData.contact.fullName || "My").trim().replace(/\s+/g, "_")}_Resume`);
      setErrorMsg(null);
      setDownloadedKey(null);
    }
  }, [isOpen, resumeData.contact.fullName]);

  const executeBackendExport = async (fmt: ExportFormat) => {
    setErrorMsg(null);
    setDownloadingKey(fmt);
    try {
      await exportResumeFile(fmt, resumeData, customization, paperSize, filename);
      setDownloadedKey(fmt);
      setTimeout(() => setDownloadedKey((prev) => (prev === fmt ? null : prev)), 3000);
      setTimeout(() => {
        onClose();
        openReviewModal();
      }, 900);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          `Could not download ${fmt.toUpperCase()}. Please ensure the backend server (port 8005) is running.`
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleBackendExport = async (fmt: ExportFormat) => {
    const audit = runResumePreExportAudit(resumeData);
    if (audit.hasIssues) {
      setAuditResult(audit);
      setPendingFormat(fmt);
      setIsAuditModalOpen(true);
      return;
    }
    await executeBackendExport(fmt);
  };

  const handleBrowserPrintPDF = () => {
    const audit = runResumePreExportAudit(resumeData);
    if (audit.hasIssues) {
      setAuditResult(audit);
      setPendingFormat("print");
      setIsAuditModalOpen(true);
      return;
    }
    onClose();
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        openReviewModal();
      }, 1500);
    }, 150);
  };

  const handleDownloadJSON = () => {
    const safe = filename.trim().replace(/[^A-Za-z0-9_\-]+/g, "_") || "Resume_Backup";
    const blob = new Blob([JSON.stringify(resumeData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safe}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadedKey("json");
    setTimeout(() => setDownloadedKey((prev) => (prev === "json" ? null : prev)), 3000);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        setResumeData(parsed);
        setDownloadedKey("import");
        setErrorMsg(null);
        setTimeout(() => onClose(), 800);
      } catch {
        setErrorMsg("Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  };

  const primaryFormats: {
    id: ExportFormat;
    title: string;
    ext: string;
    badge: string;
    badgeClass: string;
    desc: string;
    icon: React.ElementType;
    accentBg: string;
  }[] = [
    {
      id: "pdf",
      title: "Direct PDF Document",
      ext: ".pdf",
      badge: "Recommended",
      badgeClass: "bg-red-100 text-red-700",
      desc: "Instant 1-click download. Crisp ATS-compliant vector PDF ready for job portals.",
      icon: FileText,
      accentBg: "bg-red-50 text-red-600",
    },
    {
      id: "docx",
      title: "Microsoft Word",
      ext: ".docx",
      badge: "100% Editable",
      badgeClass: "bg-blue-100 text-blue-700",
      desc: "Fully editable Word document with headings, bullets & colors. Opens in MS Word & Google Docs.",
      icon: FileType2,
      accentBg: "bg-blue-50 text-blue-600",
    },
    {
      id: "txt",
      title: "Plain Text (ATS)",
      ext: ".txt",
      badge: "Pure Text",
      badgeClass: "bg-slate-200 text-slate-700",
      desc: "Clean unformatted text for strict ATS forms, email bodies, or quick copy-pasting.",
      icon: FileText,
      accentBg: "bg-slate-100 text-slate-700",
    },
    {
      id: "rtf",
      title: "Rich Text Format",
      ext: ".rtf",
      badge: "Universal",
      badgeClass: "bg-indigo-100 text-indigo-700",
      desc: "Universal formatted document compatible with Word, Apple Pages, WordPad & LibreOffice.",
      icon: FileText,
      accentBg: "bg-indigo-50 text-indigo-600",
    },
    {
      id: "html",
      title: "Standalone Web CV",
      ext: ".html",
      badge: "Web Portfolio",
      badgeClass: "bg-emerald-100 text-emerald-700",
      desc: "Self-contained responsive HTML page. Open offline in any browser or host as your web CV.",
      icon: Globe,
      accentBg: "bg-emerald-50 text-emerald-600",
    },
    {
      id: "md",
      title: "Markdown Resume",
      ext: ".md",
      badge: "Developer",
      badgeClass: "bg-purple-100 text-purple-700",
      desc: "Clean Markdown syntax tailored for GitHub profiles, Notion, and technical portfolios.",
      icon: FileCode2,
      accentBg: "bg-purple-50 text-purple-600",
    },
  ];

  if (!isOpen) return null;

  return (
    <>
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-blue-50/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Export & Download Center</h3>
              <p className="text-xs text-slate-500">
                Download your CV in PDF, Microsoft Word, Text, RTF, HTML, Markdown or JSON — 100% Free
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {/* File Name & Page Size Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Custom File Name
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="e.g. Oliver_Bennett_Resume"
                className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Paper Size (PDF & Word)
              </label>
              <div className="grid grid-cols-2 gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setPaperSize("A4")}
                  className={`py-1.5 rounded-md text-xs font-semibold transition ${
                    paperSize === "A4"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  A4
                </button>
                <button
                  type="button"
                  onClick={() => setPaperSize("LETTER")}
                  className={`py-1.5 rounded-md text-xs font-semibold transition ${
                    paperSize === "LETTER"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  US Letter
                </button>
              </div>
            </div>
          </div>

          {/* Error alert */}
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Primary Document Formats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {primaryFormats.map((item) => {
              const Icon = item.icon;
              const isLoading = downloadingKey === item.id;
              const isDone = downloadedKey === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={downloadingKey !== null}
                  onClick={() => handleBackendExport(item.id)}
                  className="text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:shadow-md transition group flex items-start gap-3.5 disabled:opacity-60"
                >
                  <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${item.accentBg}`}>
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="grow min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition truncate">
                        {item.title}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${item.badgeClass}`}>
                        {isDone ? "Downloaded!" : item.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                    <div className="mt-2 text-[11px] font-semibold text-blue-600 flex items-center gap-1">
                      <Download className="w-3 h-3" />
                      <span>Download {item.ext.toUpperCase()}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Exact Visual Canvas Print-to-PDF Option */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  Visual Canvas Print-to-PDF (Exact Multi-Column & Photo Layout)
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Captures the exact visual template shown on screen (including profile photo & two-column sidebar). Choose "Save as PDF" in the print dialog.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleBrowserPrintPDF}
              className="shrink-0 px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-700 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>

          {/* Backup & Restore JSON */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 flex items-center gap-1.5">
              <FileJson className="w-4 h-4 text-slate-400" />
              <span>Data Portability: Save or restore your resume progress anytime</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadJSON}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{downloadedKey === "json" ? "Saved JSON!" : "Backup JSON"}</span>
              </button>
              <label className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{downloadedKey === "import" ? "Restored!" : "Restore JSON"}</span>
                <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Pre-Export Quality Audit Modal */}
    <PreExportAuditModal
      isOpen={isAuditModalOpen}
      onClose={() => setIsAuditModalOpen(false)}
      auditResult={auditResult}
      pendingFormat={pendingFormat === "print" ? "pdf" : (pendingFormat || "pdf")}
      onProceedExport={(fmt) => {
        setIsAuditModalOpen(false);
        if (pendingFormat === "print") {
          onClose();
          setTimeout(() => window.print(), 150);
        } else {
          executeBackendExport(fmt || (pendingFormat as ExportFormat) || "pdf");
        }
      }}
    />
    </>
  );
};
