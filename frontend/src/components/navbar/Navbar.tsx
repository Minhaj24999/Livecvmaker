import { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { useAuthStore } from "../../store/useAuthStore";
import { getTemplateById, RESUME_TEMPLATES } from "../../data/templates";
import { TemplateSwitcherDrawer } from "../templates/TemplateSwitcherDrawer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  Printer,
  Palette,
  Layout,
  ShieldCheck,
  RotateCcw,
  Download,
  FileType2,
  SlidersHorizontal,
  Loader2,
  ChevronDown,
  User,
  Cloud,
  LogOut,
  FolderOpen,
  Plus
} from "lucide-react";
import { checkResumeATS, exportResumeFile } from "../../services/api";
import type { ExportFormat } from "../../services/api";
import { runResumePreExportAudit } from "../../utils/resumeAudit";
import type { AuditResult } from "../../utils/resumeAudit";
import { PreExportAuditModal } from "../export/PreExportAuditModal";

interface NavbarProps {
  onOpenATS: () => void;
  onOpenExport: () => void;
}

export const Navbar = ({ onOpenATS, onOpenExport }: NavbarProps) => {
  const {
    customization,
    setAccentColor,
    loadSampleData,
    resumeData,
    setATSResult,
    atsResult,
    currentView,
    setCurrentView,
    builderMode,
    setBuilderMode,
    openReviewModal,
  } = useResumeStore();

  const {
    user,
    savedResumes,
    openAuthModal,
    logout,
    syncCurrentResumeToCloud,
    isSyncing,
    lastSyncedAt
  } = useAuthStore();

  const [isCheckingATS, setIsCheckingATS] = useState(false);
  const [showTemplateDrawer, setShowTemplateDrawer] = useState(false);
  const [quickDownloading, setQuickDownloading] = useState<ExportFormat | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [pendingQuickFormat, setPendingQuickFormat] = useState<ExportFormat | "print" | null>(null);

  const activeTemplate = getTemplateById(customization.templateId);

  const handleRunATSCheck = async () => {
    setIsCheckingATS(true);
    const result = await checkResumeATS(resumeData);
    if (result) {
      setATSResult(result);
    }
    setIsCheckingATS(false);
    onOpenATS();
  };

  const handleManualCloudSync = async () => {
    if (!user) {
      openAuthModal("login");
      return;
    }
    await syncCurrentResumeToCloud(
      resumeData.contact.fullName ? `${resumeData.contact.fullName}'s Resume` : "My Resume",
      customization.templateId,
      customization.accentColor,
      customization.fontFamily,
      resumeData,
      atsResult?.score || 0
    );
  };

  const executeQuickExport = async (fmt: ExportFormat) => {
    setQuickDownloading(fmt);
    try {
      await exportResumeFile(fmt, resumeData, customization, "A4");
      setTimeout(() => {
        openReviewModal();
      }, 900);
    } catch (err: any) {
      alert(
        err?.message ||
          `Failed to export ${fmt.toUpperCase()}. Ensure backend is running.`
      );
    } finally {
      setQuickDownloading(null);
    }
  };

  const handleQuickExport = async (fmt: ExportFormat) => {
    const audit = runResumePreExportAudit(resumeData);
    if (audit.hasIssues) {
      setAuditResult(audit);
      setPendingQuickFormat(fmt);
      setIsAuditOpen(true);
      return;
    }
    await executeQuickExport(fmt);
  };

  const handlePrintPDF = () => {
    const audit = runResumePreExportAudit(resumeData);
    if (audit.hasIssues) {
      setAuditResult(audit);
      setPendingQuickFormat("print");
      setIsAuditOpen(true);
      return;
    }
    setTimeout(() => window.print(), 100);
  };

  return (
    <>
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        {/* ROW 1: Brand Logo, Primary Navigation, and Main Actions */}
        <div className="max-w-[1650px] mx-auto px-3 sm:px-4 md:px-6 min-h-[66px] h-[66px] md:h-[70px] flex items-center justify-between gap-3">
          {/* Left: Brand & Primary Navigation Links */}
          <div className="flex items-center space-x-3 lg:space-x-5 shrink-0">
            <div
              onClick={() => setCurrentView("landing")}
              className="flex items-center space-x-2.5 cursor-pointer group shrink-0"
              title="LiveCV Home"
            >
              <div className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center group-hover:scale-105 transition shrink-0">
                <img src="/brand-logo.png" alt="LiveCV Logo" className="w-full h-full object-contain" />
              </div>
              <div className="whitespace-nowrap">
                <h1 className="text-lg md:text-xl font-black tracking-tight text-slate-900 flex items-center gap-1.5 leading-none">
                  LiveCV{" "}
                  <Badge variant="outline" className="text-[11px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-extrabold uppercase border-transparent">
                    Pro
                  </Badge>
                </h1>
                <p className="text-[11px] text-slate-500 font-semibold mt-0.5 hidden 2xl:block">
                  Engineer for ATS Standards
                </p>
              </div>
            </div>

            {/* Primary Navigation Links */}
            <nav className="hidden xl:flex items-center space-x-1 text-[14px] md:text-[15px] font-bold shrink-0">
              <button
                onClick={() => setCurrentView("builder")}
                className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition cursor-pointer text-[14px] md:text-[15px] ${
                  currentView === "builder"
                    ? "bg-slate-100 text-blue-600 font-black shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold"
                }`}
              >
                Builder
              </button>

              {/* My Resumes Tab */}
              <button
                onClick={() => {
                  if (!user) {
                    openAuthModal("login");
                  } else {
                    setCurrentView("dashboard");
                  }
                }}
                className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer text-[14px] md:text-[15px] ${
                  currentView === "dashboard"
                    ? "bg-slate-100 text-blue-600 font-black shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold"
                }`}
              >
                <span>My Resumes</span>
                {user && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black leading-none">
                    {savedResumes.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setCurrentView("cover-letter")}
                className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition cursor-pointer text-[14px] md:text-[15px] ${
                  currentView === "cover-letter"
                    ? "bg-slate-100 text-blue-600 font-black shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold"
                }`}
              >
                Cover Letter
              </button>

              <button
                onClick={() => setCurrentView("ats-scanner")}
                className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition cursor-pointer text-[14px] md:text-[15px] ${
                  currentView === "ats-scanner"
                    ? "bg-slate-100 text-blue-600 font-black shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold"
                }`}
              >
                ATS Scanner
              </button>

              <button
                onClick={() => setCurrentView("templates")}
                className={`px-3.5 py-2 rounded-xl whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer text-[14px] md:text-[15px] ${
                  currentView === "templates"
                    ? "bg-slate-100 text-blue-600 font-black shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold"
                }`}
              >
                <span>Templates</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black leading-none">
                  {RESUME_TEMPLATES.length}
                </span>
              </button>
            </nav>
          </div>

          {/* Right: Actions & User Profile */}
          <div className="flex items-center space-x-2 md:space-x-3 shrink-0">
            {/* Mobile quick designs button (visible only in builder mode on mobile) */}
            {currentView === "builder" && (
              <button
                type="button"
                onClick={() => setShowTemplateDrawer(true)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition"
              >
                <Layout className="w-4 h-4 text-blue-600" />
                <span>Designs ({RESUME_TEMPLATES.length})</span>
              </button>
            )}

            {/* ATS Score Check Button */}
            <Button
              variant="outline"
              onClick={handleRunATSCheck}
              disabled={isCheckingATS}
              className="hidden sm:flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 hover:text-emerald-900 border-emerald-200 text-[13px] md:text-sm font-bold whitespace-nowrap transition shadow-xs shrink-0 cursor-pointer h-9"
            >
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
              <span>
                {isCheckingATS
                  ? "Scanning..."
                  : atsResult
                  ? `ATS: ${atsResult.score}/100`
                  : "ATS Scan"}
              </span>
            </Button>

            {/* Export Options Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[13px] md:text-sm font-bold whitespace-nowrap transition shadow-md shadow-blue-500/25 cursor-pointer h-9"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Export</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 text-sm space-y-1">
                <DropdownMenuLabel className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Quick Download
                </DropdownMenuLabel>

                <DropdownMenuItem
                  disabled={quickDownloading !== null}
                  onClick={() => handleQuickExport("pdf")}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-red-50 hover:text-red-700 font-bold text-slate-800 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    {quickDownloading === "pdf" ? (
                      <Loader2 className="w-4.5 h-4.5 animate-spin text-red-600" />
                    ) : (
                      <FileText className="w-4.5 h-4.5 text-red-600" />
                    )}
                    <span className="text-sm font-bold">Download PDF (.pdf)</span>
                  </span>
                  <Badge variant="destructive" className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded font-black border-transparent">
                    ATS
                  </Badge>
                </DropdownMenuItem>

                <DropdownMenuItem
                  disabled={quickDownloading !== null}
                  onClick={() => handleQuickExport("docx")}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-blue-50 hover:text-blue-700 font-bold text-slate-800 flex items-center justify-between transition cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    {quickDownloading === "docx" ? (
                      <Loader2 className="w-4.5 h-4.5 animate-spin text-blue-600" />
                    ) : (
                      <FileType2 className="w-4.5 h-4.5 text-blue-600" />
                    )}
                    <span className="text-sm font-bold">Download Word (.docx)</span>
                  </span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  disabled={quickDownloading !== null}
                  onClick={() => handleQuickExport("txt")}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-100 text-slate-700 font-semibold flex items-center gap-2.5 transition cursor-pointer"
                >
                  {quickDownloading === "txt" ? (
                    <Loader2 className="w-4.5 h-4.5 animate-spin text-slate-500" />
                  ) : (
                    <Download className="w-4.5 h-4.5 text-slate-500" />
                  )}
                  <span className="text-sm font-semibold">Plain Text (.txt)</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={handlePrintPDF}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl hover:bg-slate-100 text-slate-700 font-semibold flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Printer className="w-4.5 h-4.5 text-slate-500" />
                  <span className="text-sm font-semibold">Print Exact Visual PDF</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator className="border-t border-slate-100 my-1" />

                <DropdownMenuItem
                  onClick={onOpenExport}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold flex items-center justify-between transition cursor-pointer focus:bg-blue-600 focus:text-white"
                >
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" />
                    <span className="text-sm font-bold">All Formats &amp; Options</span>
                  </span>
                  <span className="text-xs opacity-90 font-medium">
                    RTF • HTML • MD
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Profile / Auth Area */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 p-1.5 pl-2.5 pr-3 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition cursor-pointer outline-none"
                  >
                    {user.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={user.name}
                        className="w-7 h-7 rounded-full object-cover border border-slate-300"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-bold text-slate-800 max-w-[100px] truncate hidden sm:inline">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-64 bg-white border border-slate-200 rounded-2xl shadow-2xl p-2 z-50 text-xs space-y-1">
                  {/* User Header */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm truncate">
                        {user.name}
                      </span>
                      <Badge variant="outline" className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide bg-blue-100 text-blue-700 border-transparent">
                        {user.provider}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>

                  <DropdownMenuItem
                    onClick={() => setCurrentView("dashboard")}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-blue-50 text-slate-800 hover:text-blue-700 font-semibold flex items-center justify-between transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-blue-600" />
                      <span>My Saved Resumes</span>
                    </span>
                    <Badge variant="secondary" className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                      {savedResumes.length}
                    </Badge>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => {
                      loadSampleData();
                      useAuthStore.getState().setActiveCloudResumeId(null);
                      setCurrentView("builder");
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 text-slate-700 font-medium flex items-center gap-2 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-slate-400" />
                    <span>Create New Resume</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="border-t border-slate-100 my-1" />

                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-red-50 text-red-600 font-semibold flex items-center gap-2 transition cursor-pointer focus:bg-red-50 focus:text-red-600"
                  >
                    <LogOut className="w-4 h-4 text-red-500" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                type="button"
                onClick={() => openAuthModal("login")}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[13px] md:text-sm tracking-wide shadow-md shadow-blue-600/20 transition flex items-center gap-2 cursor-pointer shrink-0 h-9"
              >
                <User className="w-4 h-4" />
                <span>SIGN IN</span>
              </Button>
            )}
          </div>
        </div>

        {/* ROW 2: Dedicated Builder Studio Bar (only in builder mode) */}
        {currentView === "builder" && (
          <div className="border-t border-slate-200/90 bg-slate-50/95 backdrop-blur-xs">
            <div className="max-w-[1650px] mx-auto px-3 sm:px-4 md:px-6 min-h-[54px] h-[54px] md:h-[58px] flex items-center justify-between gap-3 overflow-x-auto scrollbar-none">
              {/* Left: Cloud Sync + Layout Mode Switcher */}
              <div className="flex items-center space-x-2.5 sm:space-x-3.5 shrink-0">
                {/* Cloud Sync Status Pill */}
                <button
                  type="button"
                  onClick={handleManualCloudSync}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-[13px] md:text-sm font-bold transition cursor-pointer shrink-0 ${
                    user
                      ? "bg-white border-slate-200 hover:bg-blue-50 hover:border-blue-200 text-slate-700 shadow-2xs"
                      : "bg-blue-50/90 border-blue-200 hover:bg-blue-100 text-blue-700 shadow-2xs"
                  }`}
                  title={user ? "Click to save resume to your profile" : "Sign in to save your resume online"}
                >
                  {isSyncing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      <span>Saving...</span>
                    </>
                  ) : user ? (
                    <>
                      <Cloud className="w-4 h-4 text-emerald-500" />
                      <span className="text-[13px] md:text-sm font-bold text-slate-700">
                        {lastSyncedAt ? "Saved to Profile" : "Save to Profile"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Cloud className="w-4 h-4 text-blue-600" />
                      <span className="text-[13px] md:text-sm font-extrabold text-blue-700">Save Online</span>
                    </>
                  )}
                </button>

                {/* Mode Switcher */}
                <div className="flex items-center bg-slate-200/80 p-1 rounded-xl border border-slate-200/90 text-sm shrink-0">
                  <button
                    onClick={() => setBuilderMode("wizard")}
                    className={`px-3.5 py-1.5 rounded-lg font-bold text-xs md:text-sm whitespace-nowrap transition cursor-pointer ${
                      builderMode === "wizard"
                        ? "bg-white text-blue-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Wizard
                  </button>
                  <button
                    onClick={() => setBuilderMode("canvas")}
                    className={`px-3.5 py-1.5 rounded-lg font-bold text-xs md:text-sm whitespace-nowrap transition cursor-pointer ${
                      builderMode === "canvas"
                        ? "bg-white text-blue-600 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Split Canvas
                  </button>
                </div>
              </div>

              {/* Right: Reset Sample + Template Switcher + Palette Swatches */}
              <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
                {/* Load Sample Reset Button */}
                <button
                  onClick={loadSampleData}
                  title="Reset to Clean Sample Profile"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-white bg-transparent rounded-xl border border-transparent hover:border-slate-200 text-xs md:text-sm font-bold transition shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-slate-500" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                {/* 54-Design Visual Switcher Button */}
                <button
                  type="button"
                  onClick={() => setShowTemplateDrawer(true)}
                  className="flex items-center gap-2 bg-white hover:bg-blue-50 hover:text-blue-700 border border-slate-200 hover:border-blue-300 rounded-xl px-3.5 py-1.5 text-xs md:text-sm font-bold text-slate-800 whitespace-nowrap transition cursor-pointer shadow-2xs shrink-0"
                  title="Switch among 54 CV designs"
                >
                  <Layout className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="max-w-[110px] xl:max-w-[140px] truncate text-xs md:text-sm font-bold">
                    {activeTemplate.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-black border border-blue-200/60 leading-none">
                    {RESUME_TEMPLATES.length}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>

                {/* Active Template's 6 Curated Color Swatches + Custom Color */}
                <div className="flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200/90 shadow-2xs shrink-0">
                  <Palette className="w-4 h-4 text-slate-500 shrink-0" />
                  <div className="flex items-center space-x-1.5">
                    {activeTemplate.colors.map((c) => {
                      const isSelected =
                        customization.accentColor.toLowerCase() ===
                        c.hex.toLowerCase();
                      return (
                        <button
                          key={c.hex}
                          type="button"
                          title={`${c.name} (${c.hex})`}
                          onClick={() => setAccentColor(c.hex)}
                          className={`w-5.5 h-5.5 rounded-full transition-transform border border-black/15 shrink-0 cursor-pointer ${
                            isSelected
                              ? "ring-2 ring-offset-2 ring-blue-500 scale-110"
                              : "hover:scale-110"
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    })}
                    <label
                      title="Custom color"
                      className="w-5.5 h-5.5 rounded-full border border-dashed border-slate-400 flex items-center justify-center text-xs font-black text-slate-600 cursor-pointer hover:border-blue-600 hover:text-blue-600 bg-white overflow-hidden shrink-0"
                    >
                      <span>+</span>
                      <input
                        type="color"
                        value={customization.accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Slide-over 54-Design Switcher Drawer */}
      <TemplateSwitcherDrawer
        isOpen={showTemplateDrawer}
        onClose={() => setShowTemplateDrawer(false)}
      />

      {/* Pre-Export Quality Audit Modal */}
      <PreExportAuditModal
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        auditResult={auditResult}
        pendingFormat={pendingQuickFormat === "print" ? "pdf" : (pendingQuickFormat || "pdf")}
        onProceedExport={(fmt) => {
          setIsAuditOpen(false);
          if (pendingQuickFormat === "print") {
            setTimeout(() => window.print(), 100);
          } else {
            executeQuickExport(fmt || (pendingQuickFormat as ExportFormat) || "pdf");
          }
        }}
      />
    </>
  );
};
