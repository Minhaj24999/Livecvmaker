import React, { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { exportCoverLetterFile } from "../../services/api";
import { getReadableAccentOnWhite } from "../../utils/colorUtils";
import { 
  FileText, 
  FileType2,
  Download,
  Printer, 
  ArrowLeft, 
  Sparkles, 
  Building2, 
  User,
  Loader2
} from "lucide-react";

const COVER_LETTER_PRESETS = {
  standard: {
    subject: "Application for Senior Engineering Role",
    opening: "I am writing to express my enthusiastic interest in the position at your company. With a strong track record of engineering scalable digital solutions and optimizing high-performance systems, I am excited about the opportunity to contribute to your team's mission.",
    body: "Throughout my career, I have consistently driven technical execution, spearheaded the migration of mission-critical architectures, and collaborated cross-functionally to deliver measurable user impact. My background combines deep domain expertise with a commitment to continuous operational excellence and mentorship.",
    closing: "Your organization's culture of innovation strongly aligns with my professional aspirations. I welcome the opportunity to discuss how my skill set can accelerate your upcoming engineering and business goals. Thank you for your time and consideration."
  },
  careerChange: {
    subject: "Application for Professional Role - Transferable Experience",
    opening: "I am writing to submit my application for the role at your organization. Having cultivated extensive strategic problem-solving and cross-functional leadership skills in my previous career, I am eager to channel my diverse perspectives into your dynamic environment.",
    body: "While my background spans unique operational domains, the core competencies I bring—analytical rigor, rapid adaptability, and a proven ability to lead high-stakes initiatives—directly translate into value for your team. I have repeatedly demonstrated my ability to quickly master new toolkits and deliver measurable ROI.",
    closing: "I am confident that my unique background will bring a fresh, valuable perspective to your team. I look forward to the possibility of discussing how my experience can benefit your strategic roadmap."
  },
  graduate: {
    subject: "Application for Graduate / Entry-Level Role",
    opening: "I am excited to apply for the position at your company. Having recently completed my academic degree with honors, I am eager to apply my foundational skills and passion for technology to high-impact production initiatives.",
    body: "During my academic tenure, I completed rigorous coursework and delivered hands-on collaborative capstone projects that mirrored production Agile workflows. My projects demonstrated not only technical fluency but also strong initiative, proactive communication, and problem-solving tenacity.",
    closing: "I would be thrilled to begin my professional journey with your esteemed organization. Thank you for considering my application, and I look forward to the opportunity for an interview."
  }
};

export const CoverLetterView: React.FC = () => {
  const { 
    coverLetterData, 
    updateCoverLetter, 
    resumeData, 
    customization, 
    setCurrentView 
  } = useResumeStore();

  const [activePreset, setActivePreset] = useState<"standard" | "careerChange" | "graduate">("standard");
  const [downloadingFmt, setDownloadingFmt] = useState<"pdf" | "docx" | "txt" | null>(null);

  const applyPreset = (key: "standard" | "careerChange" | "graduate") => {
    setActivePreset(key);
    const preset = COVER_LETTER_PRESETS[key];
    updateCoverLetter("subject", preset.subject);
    updateCoverLetter("openingParagraph", preset.opening);
    updateCoverLetter("bodyParagraph", preset.body);
    updateCoverLetter("closingParagraph", preset.closing);
  };

  const handleDirectExport = async (fmt: "pdf" | "docx" | "txt") => {
    setDownloadingFmt(fmt);
    try {
      await exportCoverLetterFile(fmt, coverLetterData, resumeData, customization.accentColor, "A4");
    } catch (err: any) {
      alert(err?.message || `Failed to export cover letter as ${fmt.toUpperCase()}.`);
    } finally {
      setDownloadingFmt(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const accent = customization.accentColor;
  const accentText = getReadableAccentOnWhite(accent);

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCurrentView("builder")}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition flex items-center gap-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Resume</span>
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>Cover Letter Generator</span>
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            <button
              disabled={downloadingFmt !== null}
              onClick={() => handleDirectExport("pdf")}
              className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs disabled:opacity-60"
            >
              {downloadingFmt === "pdf" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              <span>PDF</span>
            </button>
            <button
              disabled={downloadingFmt !== null}
              onClick={() => handleDirectExport("docx")}
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs disabled:opacity-60"
            >
              {downloadingFmt === "docx" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileType2 className="w-3.5 h-3.5" />}
              <span>Word (.docx)</span>
            </button>
            <button
              disabled={downloadingFmt !== null}
              onClick={() => handleDirectExport("txt")}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs disabled:opacity-60"
            >
              {downloadingFmt === "txt" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
              <span>Text (.txt)</span>
            </button>
            <button
              onClick={handlePrint}
              className="hidden sm:flex px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Screen Container */}
      <main className="grow max-w-[1600px] w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: EDITING FORM */}
          <section className="no-print lg:col-span-5 space-y-6">
            {/* Presets Header */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Choose Letter Archetype:</span>
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset("standard")}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition ${
                    activePreset === "standard"
                      ? "bg-blue-50 border-blue-500 text-blue-700 font-bold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Standard
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("careerChange")}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition ${
                    activePreset === "careerChange"
                      ? "bg-blue-50 border-blue-500 text-blue-700 font-bold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Career Shift
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset("graduate")}
                  className={`py-2 px-3 text-xs font-semibold rounded-lg border transition ${
                    activePreset === "graduate"
                      ? "bg-blue-50 border-blue-500 text-blue-700 font-bold"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Graduate
                </button>
              </div>
            </div>

            {/* Recipient Details */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Recipient & Employer Details</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Hiring Manager Name</label>
                  <input
                    type="text"
                    value={coverLetterData.recipientName}
                    onChange={(e) => updateCoverLetter("recipientName", e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Manager Title</label>
                  <input
                    type="text"
                    value={coverLetterData.recipientTitle}
                    onChange={(e) => updateCoverLetter("recipientTitle", e.target.value)}
                    placeholder="e.g. Director of Engineering"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={coverLetterData.companyName}
                    onChange={(e) => updateCoverLetter("companyName", e.target.value)}
                    placeholder="e.g. Acme Corporation"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Company Address</label>
                  <input
                    type="text"
                    value={coverLetterData.companyAddress}
                    onChange={(e) => updateCoverLetter("companyAddress", e.target.value)}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Letter Body Paragraphs */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <User className="w-4 h-4 text-blue-600" />
                <span>Letter Content & Narrative</span>
              </h3>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Subject Line</label>
                <input
                  type="text"
                  value={coverLetterData.subject}
                  onChange={(e) => updateCoverLetter("subject", e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Opening Paragraph (The Hook)</label>
                <textarea
                  rows={3}
                  value={coverLetterData.openingParagraph}
                  onChange={(e) => updateCoverLetter("openingParagraph", e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Body Paragraph (Core Impact & Value)</label>
                <textarea
                  rows={4}
                  value={coverLetterData.bodyParagraph}
                  onChange={(e) => updateCoverLetter("bodyParagraph", e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Closing & Call to Action</label>
                <textarea
                  rows={3}
                  value={coverLetterData.closingParagraph}
                  onChange={(e) => updateCoverLetter("closingParagraph", e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg leading-relaxed"
                />
              </div>
            </div>
          </section>

          {/* RIGHT: LIVE A4 COVER LETTER CANVAS */}
          <section className="lg:col-span-7 flex justify-center sticky top-24">
            <div 
              id="cover-letter-canvas"
              className="print-area w-full max-w-[794px] min-h-[1123px] bg-white shadow-2xl rounded-sm p-12 text-slate-800 transition-all select-none cursor-default space-y-6"
              style={{ fontFamily: customization.fontFamily }}
            >
              {/* Header Matching Resume */}
              <div className="border-b-2 pb-5" style={{ borderColor: accent }}>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {resumeData.contact.fullName || "Your Full Name"}
                </h1>
                <p className="text-sm font-semibold mt-0.5" style={{ color: accentText }}>
                  {resumeData.contact.jobTitle}
                </p>
                <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
                  <span>{resumeData.contact.email}</span>
                  <span>{resumeData.contact.phone}</span>
                  <span>{[resumeData.contact.city, resumeData.contact.country].filter(Boolean).join(", ")}</span>
                </div>
              </div>

              {/* Date & Recipient Block */}
              <div className="text-xs text-slate-600 space-y-1 pt-2">
                <p className="font-medium text-slate-400">{coverLetterData.letterDate}</p>
                <div className="pt-2">
                  <p className="font-bold text-slate-800">{coverLetterData.recipientName}</p>
                  <p>{coverLetterData.recipientTitle}</p>
                  <p className="font-semibold text-slate-700">{coverLetterData.companyName}</p>
                  <p>{coverLetterData.companyAddress}</p>
                </div>
              </div>

              {/* Subject */}
              {coverLetterData.subject && (
                <div className="pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    RE: {coverLetterData.subject}
                  </p>
                </div>
              )}

              {/* Salutation */}
              <div className="text-xs font-semibold text-slate-800">
                {coverLetterData.salutation || `Dear ${coverLetterData.recipientName || "Hiring Manager"},`}
              </div>

              {/* Body */}
              <div className="text-xs text-slate-700 space-y-4 leading-relaxed text-justify">
                <p>{coverLetterData.openingParagraph}</p>
                <p>{coverLetterData.bodyParagraph}</p>
                <p>{coverLetterData.closingParagraph}</p>
              </div>

              {/* Signoff */}
              <div className="pt-4 text-xs space-y-1">
                <p>{coverLetterData.signoff || "Sincerely,"}</p>
                <p className="font-bold text-slate-900 text-sm pt-2">
                  {resumeData.contact.fullName}
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
