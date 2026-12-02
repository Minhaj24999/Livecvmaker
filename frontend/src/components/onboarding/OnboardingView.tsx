import React, { useMemo, useState, useRef } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { RESUME_TEMPLATES, TEMPLATE_CATEGORIES } from "../../data/templates";
import type { TemplateConfig } from "../../data/templates";
import { getTemplatePreviewResume } from "../../data/templatePreviewData";
import { TemplateMiniPreview } from "../templates/TemplateMiniPreview";
import {
  Briefcase,
  GraduationCap,
  Layers,
  UploadCloud,
  PlusCircle,
  ArrowRight,
  ArrowLeft,
  Check,
  Search,
  Sparkles,
} from "lucide-react";
import { parseUploadedResumeFile } from "../../services/api";

const EXPERIENCE_OPTIONS = [
  { id: "student", label: "No Experience / Student", desc: "Just starting your career or graduating soon", icon: GraduationCap },
  { id: "<3", label: "Entry Level (Less than 3 years)", desc: "Building core skills and gaining project experience", icon: Briefcase },
  { id: "3-5", label: "Mid-Level Professional (3–5 years)", desc: "Demonstrated track record of delivering impact", icon: Layers },
  { id: "5-10", label: "Experienced Senior (5–10 years)", desc: "Leading projects, mentoring teams, driving architecture", icon: Sparkles },
  { id: "10+", label: "Executive / Lead (10+ years)", desc: "Organizational strategy, leadership, and executive outcomes", icon: Briefcase }
];

export const OnboardingView: React.FC = () => {
  const {
    setCurrentView,
    setResumeData,
    customization,
    setTemplate,
    experienceLevel,
    setExperienceLevel
  } = useResumeStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [cardColors, setCardColors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESUME_TEMPLATES.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.layoutBadge.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, searchQuery]);

  const getCardColor = (tmpl: TemplateConfig) => {
    if (cardColors[tmpl.id]) return cardColors[tmpl.id];
    if (customization.templateId === tmpl.id) return customization.accentColor;
    return tmpl.defaultColor;
  };

  const selectedTemplate = useMemo(() => {
    return RESUME_TEMPLATES.find((t) => t.id === customization.templateId) || RESUME_TEMPLATES[0];
  }, [customization.templateId]);
  const selectedHex = getCardColor(selectedTemplate);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const parsed = await parseUploadedResumeFile(file);
      if (parsed) {
        setResumeData(parsed);
        setCurrentView("builder");
      }
    } catch (err: any) {
      alert(err.message || "Failed to parse file. Please try another resume file.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans">
      {/* Top Header */}
      <header className="border-b border-slate-200 bg-white py-4 px-6 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 flex items-center justify-center shrink-0">
              <img src="/brand-logo.png" alt="LiveCV Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-slate-900 text-sm">LiveCV Onboarding</span>
          </div>

          {/* Stepper Dots */}
          <div className="flex items-center space-x-3 text-xs font-semibold text-slate-400">
            <span className={step >= 1 ? "text-blue-600 font-bold" : ""}>1. Experience</span>
            <span>&rarr;</span>
            <span className={step >= 2 ? "text-blue-600 font-bold" : ""}>2. Design ({RESUME_TEMPLATES.length})</span>
            <span>&rarr;</span>
            <span className={step >= 3 ? "text-blue-600 font-bold" : ""}>3. Start Mode</span>
          </div>

          <button
            onClick={() => setCurrentView("landing")}
            className="text-xs text-slate-400 hover:text-slate-600"
          >
            Exit
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className={`${step === 2 ? "max-w-6xl pb-28" : "max-w-4xl"} w-full mx-auto p-6 sm:p-10 my-auto`}>
        {/* STEP 1: EXPERIENCE LEVEL */}
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900">
                How long have you been working?
              </h2>
              <p className="text-slate-500 text-sm">
                We'll tailor your resume layout and bullet point suggestions based on your career stage.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
              {EXPERIENCE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = experienceLevel === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setExperienceLevel(opt.id)}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition flex items-start gap-4 ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/50 shadow-md shadow-blue-500/10"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl ${isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{opt.label}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end max-w-2xl mx-auto pt-4">
              <button
                onClick={() => setStep(2)}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition flex items-center gap-2 shadow-md shadow-blue-500/20"
              >
                <span>Next: Choose from {RESUME_TEMPLATES.length} Designs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: 54 DESIGNS & 6 COLORS EACH */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900">
                Choose from {RESUME_TEMPLATES.length} CV Designs
              </h2>
              <p className="text-slate-500 text-sm">
                Each design offers 6 custom color palettes. Pick your favorite look — you can switch anytime in the editor.
              </p>
            </div>

            {/* Search & Categories */}
            <div className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200">
              <div className="relative max-w-md mx-auto">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search designs (e.g. sidebar, minimal, dark, executive)..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                    selectedCategory === "All"
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  All ({RESUME_TEMPLATES.length})
                </button>
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Grid of Live Previews */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[58vh] overflow-y-auto pr-1">
              {filteredTemplates.map((tmpl) => {
                const isSelected = customization.templateId === tmpl.id;
                const activeHex = getCardColor(tmpl);

                return (
                  <div
                    key={tmpl.id}
                    onClick={() => setTemplate(tmpl.id, activeHex)}
                    className={`rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between overflow-hidden bg-white ${
                      isSelected
                        ? "border-blue-600 ring-2 ring-blue-600/15 shadow-lg"
                        : "border-slate-200 hover:border-slate-300 hover:shadow-md"
                    }`}
                  >
                    {/* Mini Live Preview */}
                    <div className="bg-slate-100 px-3 pt-2.5 pb-3 border-b border-slate-100 space-y-2">
                      <div className="flex items-center justify-between gap-2 min-h-[20px]">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[9.5px] font-bold">
                          {tmpl.layoutBadge}
                        </span>
                        {isSelected && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[9.5px] font-bold flex items-center gap-0.5 shadow-2xs">
                            <Check className="w-3 h-3" /> Selected
                          </span>
                        )}
                      </div>
                      <div className="rounded-sm overflow-hidden shadow-xs border border-slate-200">
                        <TemplateMiniPreview
                          template={tmpl}
                          data={getTemplatePreviewResume(tmpl.id)}
                          accentColor={activeHex}
                        />
                      </div>
                    </div>

                    {/* Meta + 6 Colors */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{tmpl.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{tmpl.tagline}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          {tmpl.colors.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              title={c.name}
                              onClick={(e) => {
                                e.stopPropagation();
                                setCardColors((prev) => ({ ...prev, [tmpl.id]: c.hex }));
                                setTemplate(tmpl.id, c.hex);
                              }}
                              className={`w-4 h-4 rounded-full transition-transform border border-black/15 ${
                                activeHex.toLowerCase() === c.hex.toLowerCase()
                                  ? "ring-2 ring-offset-1 ring-slate-900 scale-110"
                                  : "hover:scale-110"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                        <span className={`text-[10px] font-bold ${isSelected ? "text-emerald-600" : "text-blue-600"}`}>
                          {isSelected ? "Selected" : "Select"}
                        </span>
                      </div>

                      {/* Direct Next Step / Editor Button Under Each Template */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTemplate(tmpl.id, activeHex);
                          setCurrentView("builder");
                        }}
                        className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
                          isSelected
                            ? "bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white shadow-emerald-500/25 ring-2 ring-emerald-500/20"
                            : "bg-slate-900 hover:bg-blue-600 active:bg-blue-700 text-white hover:shadow-md"
                        }`}
                      >
                        <span>{isSelected ? "Use This Template & Edit" : "Choose This Template"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <button
                onClick={() => {
                  setTemplate(selectedTemplate.id, selectedHex);
                  setCurrentView("builder");
                }}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition flex items-center gap-2 shadow-md shadow-emerald-500/20"
              >
                <span>Use this template & Edit</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: STARTING PATH */}
        {step === 3 && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-extrabold text-slate-900">
                How do you want to build your resume?
              </h2>
              <p className="text-slate-500 text-sm">
                Upload your previous CV to automatically import your info, or start fresh from scratch.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
              {/* Option 1: Upload */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-8 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/40 hover:bg-blue-50 cursor-pointer transition text-center space-y-4 group"
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Upload Existing Resume</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Auto-fill your experience, education, and skills from a PDF, DOCX, or TXT file.
                  </p>
                </div>
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-2xs font-bold">
                  {isUploading ? "Parsing File..." : "Fastest Method"}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Option 2: Scratch */}
              <div
                onClick={() => setCurrentView("builder")}
                className="p-8 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 hover:shadow-md cursor-pointer transition text-center space-y-4 group"
              >
                <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-105 transition">
                  <PlusCircle className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Start from Scratch</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    We'll guide you step-by-step with pre-written bullet suggestions and expert tips.
                  </p>
                </div>
                <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-2xs font-bold">
                  Step-by-Step Guidance
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between max-w-2xl mx-auto pt-4">
              <button
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Action Bar - LiveCareer style */}
      {step === 2 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] py-3 px-4 sm:px-8">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Selected Template Badge */}
            <div className="flex items-center gap-3">
              <span
                className="w-4 h-4 rounded-full border border-black/15 shadow-2xs shrink-0"
                style={{ backgroundColor: selectedHex }}
              />
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    Selected: {selectedTemplate.name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                    {selectedTemplate.layoutBadge}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 hidden sm:block">
                  Click &quot;Use this template&quot; to enter the live editor and customize your resume.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="hidden sm:inline-flex px-4 py-2.5 rounded-full border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition cursor-pointer"
              >
                Upload CV instead
              </button>

              <button
                type="button"
                onClick={() => {
                  setTemplate(selectedTemplate.id, selectedHex);
                  setCurrentView("builder");
                }}
                className="grow sm:grow-0 px-7 py-2.5 sm:py-3 rounded-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02]"
              >
                <span>Use this template</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={`border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400 ${step === 2 ? "pb-24 sm:pb-20" : ""}`}>
        &copy; {new Date().getFullYear()} LiveCV Pro. All {RESUME_TEMPLATES.length} ATS templates verified against standard parsers.
      </footer>
    </div>
  );
};
