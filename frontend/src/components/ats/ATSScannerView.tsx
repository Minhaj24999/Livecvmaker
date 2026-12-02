import React, { useState, useRef } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { 
  ShieldCheck, 
  UploadCloud, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  ArrowLeft, 
  FileText, 
  Search, 
  ArrowRight
} from "lucide-react";
import { parseUploadedResumeFile, checkResumeATS } from "../../services/api";

export const ATSScannerView: React.FC = () => {
  const { resumeData, setResumeData, setCurrentView, setATSResult, atsResult } = useResumeStore();
  const [isScanning, setIsScanning] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsScanning(true);
      const parsed = await parseUploadedResumeFile(file);
      if (parsed) {
        setResumeData(parsed);
        const result = await checkResumeATS(parsed, jobDescription);
        if (result) {
          setATSResult(result);
        }
      }
    } catch (err: any) {
      alert(err.message || "Failed to parse and scan resume.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleScanCurrent = async () => {
    setIsScanning(true);
    const result = await checkResumeATS(resumeData, jobDescription);
    if (result) {
      setATSResult(result);
    }
    setIsScanning(false);
  };

  const score = atsResult?.score ?? 78;
  const status = atsResult?.status ?? "Good";

  const getScoreBadgeColor = (val: number) => {
    if (val >= 80) return "text-emerald-700 bg-emerald-50 border-emerald-300";
    if (val >= 55) return "text-amber-700 bg-amber-50 border-amber-300";
    return "text-red-700 bg-red-50 border-red-300";
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-16">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white py-4 px-6 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCurrentView("builder")}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition flex items-center gap-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Builder</span>
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>ResumeCheck™ ATS Auditor</span>
            </h1>
          </div>

          <button
            onClick={() => setCurrentView("builder")}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-md shadow-blue-500/20"
          >
            <span>Fix in Editor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="bg-gradient-to-b from-slate-900 to-indigo-950 text-white py-12 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-700/40 px-3 py-1 rounded-full">
            30+ Algorithmic Checks
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight">
            Free ATS Resume Checker & Grader
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm">
            Scan your resume against real-world Applicant Tracking System algorithms (Workday, Taleo, Greenhouse). Identify missing keywords, formatting errors, and metric density.
          </p>
        </div>
      </div>

      {/* Main Container */}
      <main className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 -mt-6">
        {/* Input / Upload Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* File Upload Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="bg-white p-6 rounded-2xl border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50/20 cursor-pointer transition flex flex-col items-center justify-center text-center space-y-3 group shadow-xs"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">Upload a New Resume File</h4>
              <p className="text-xs text-slate-500 mt-0.5">Supports PDF, DOCX, or TXT up to 10MB</p>
            </div>
            <span className="text-xs font-semibold text-blue-600">
              {isScanning ? "Scanning & Parsing..." : "Click to Browse Files"}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Quick Scan Current In-Editor Resume */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-slate-800">
                <FileText className="w-4 h-4 text-blue-600" />
                <h4 className="text-sm font-bold">Scan Current In-Progress Resume</h4>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Currently loaded: <span className="font-semibold text-slate-700">{resumeData.contact.fullName || "Your Resume"}</span> ({resumeData.experience.length} experiences, {resumeData.skills.length} skills).
              </p>
            </div>

            <button
              onClick={handleScanCurrent}
              disabled={isScanning}
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{isScanning ? "Evaluating ATS Parameters..." : "Run Fresh Scan on In-Progress Resume"}</span>
            </button>
          </div>
        </div>

        {/* Target Job Matcher Card */}
        <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Search className="w-4 h-4 text-blue-600" />
              <span>Match Against a Target Job Description (Keyword Gap Analysis):</span>
            </label>
            <span className="text-2xs text-slate-400">Optional</span>
          </div>
          <textarea
            rows={3}
            placeholder="Paste target job requirements / responsibilities here to discover missing keywords..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
          />
          <button
            onClick={handleScanCurrent}
            disabled={isScanning || !jobDescription.trim()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold text-xs rounded-lg transition flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recalculate Keyword Alignment</span>
          </button>
        </div>

        {/* Audit Results Dashboard */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Score Header */}
          <div className="p-8 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-blue-50/20 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Overall ATS Readiness Score
              </span>
              <div className="flex items-baseline justify-center sm:justify-start gap-2">
                <span className="text-5xl font-black text-slate-900">{score}</span>
                <span className="text-lg font-bold text-slate-400">/ 100</span>
              </div>
              <p className="text-xs text-slate-500 max-w-md">
                {score >= 80 
                  ? "Outstanding! Your resume structure and keyword density easily clears standard automated filters." 
                  : "Good progress. Follow the targeted action items below to maximize your interview conversion rate."}
              </p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className={`px-5 py-2.5 rounded-2xl border font-extrabold text-sm ${getScoreBadgeColor(score)}`}>
                Rating: {status}
              </div>
              <button
                onClick={() => setCurrentView("builder")}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/20 transition flex items-center gap-1"
              >
                <span>Edit in LiveCV Builder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Detailed Checks Breakdown */}
          <div className="p-6 sm:p-8 space-y-8">
            {/* Strengths */}
            {atsResult?.strengths && atsResult.strengths.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Strengths & Compliant Elements ({atsResult.strengths.length}):</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {atsResult.strengths.map((str, idx) => (
                    <div key={idx} className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-start gap-2.5 text-xs text-slate-700">
                      <span className="text-emerald-600 font-bold shrink-0">✓</span>
                      <span>{str}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Improvements */}
            {atsResult?.improvements && atsResult.improvements.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Prioritized Fix Suggestions ({atsResult.improvements.length}):</span>
                </h4>
                <div className="space-y-2">
                  {atsResult.improvements.map((imp, idx) => (
                    <div key={idx} className="p-3.5 bg-amber-50/50 rounded-xl border border-amber-100 flex items-start gap-3 text-xs text-slate-700">
                      <span className="text-amber-600 font-bold shrink-0">•</span>
                      <div className="space-y-0.5">
                        <span className="font-medium">{imp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Keyword Gaps */}
            {atsResult?.missing_keywords && atsResult.missing_keywords.length > 0 && (
              <div className="p-4 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-2.5">
                <h4 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-indigo-600" />
                  <span>Missing Keywords from Target Job:</span>
                </h4>
                <div className="flex flex-wrap gap-2">
                  {atsResult.missing_keywords.map((kw, i) => (
                    <span key={i} className="px-2.5 py-1 bg-white border border-indigo-200 rounded-md text-xs font-semibold text-indigo-800">
                      + {kw}
                    </span>
                  ))}
                </div>
                <p className="text-2xs text-indigo-700">
                  Tip: Naturally integrate these keywords into your Work Experience bullets or Skills list.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
