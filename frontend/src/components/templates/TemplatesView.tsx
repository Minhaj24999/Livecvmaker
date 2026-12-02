import React, { useEffect, useMemo, useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { getTemplatePreviewResume } from "../../data/templatePreviewData";
import {
  RESUME_TEMPLATES,
  TEMPLATE_CATEGORIES,
  LAYOUT_FILTERS,
} from "../../data/templates";
import type { TemplateConfig, LayoutFilterGroup } from "../../data/templates";
import { TemplateMiniPreview } from "./TemplateMiniPreview";
import { ResumeTemplateRenderer } from "../preview/ResumeTemplateRenderer";
import {
  ArrowRight,
  ArrowLeft,
  Layers,
  ShieldCheck,
  Search,
  Eye,
  X,
  Check,
  SlidersHorizontal,
} from "lucide-react";

export const TemplatesView: React.FC = () => {
  const { customization, setTemplate, setCurrentView } = useResumeStore();

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedLayout, setSelectedLayout] =
    useState<LayoutFilterGroup>("All Layouts");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cardColors, setCardColors] = useState<Record<string, string>>({});
  const [previewModalTemplate, setPreviewModalTemplate] =
    useState<TemplateConfig | null>(null);

  useEffect(() => {
    if (!previewModalTemplate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewModalTemplate(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewModalTemplate]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: RESUME_TEMPLATES.length };
    for (const t of RESUME_TEMPLATES) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESUME_TEMPLATES.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) {
        return false;
      }
      if (
        selectedLayout !== "All Layouts" &&
        t.layoutGroup !== selectedLayout
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.layoutBadge.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, selectedLayout, searchQuery]);

  const getSelectedColor = (tmpl: TemplateConfig): string => {
    if (cardColors[tmpl.id]) return cardColors[tmpl.id];
    if (customization.templateId === tmpl.id) return customization.accentColor;
    return tmpl.defaultColor;
  };

  const handleSelectTemplate = (tmpl: TemplateConfig, color?: string) => {
    setTemplate(tmpl.id, color || getSelectedColor(tmpl));
    setCurrentView("builder");
  };

  const handlePickCardColor = (tmplId: string, hex: string) => {
    setCardColors((prev) => ({ ...prev, [tmplId]: hex }));
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSelectedLayout("All Layouts");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      {/* Sticky Top Header */}
      <header className="border-b border-slate-200 bg-white py-3.5 px-4 sm:px-6 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setCurrentView("builder")}
              className="px-2.5 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition flex items-center gap-1.5 text-xs font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Builder</span>
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <span>CV Designs Gallery</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-bold">
                {RESUME_TEMPLATES.length} Designs
              </span>
            </h1>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by style, layout, role (e.g. sidebar, dark, minimal)..."
              className="w-full pl-9 pr-8 py-2 text-xs bg-slate-100 hover:bg-slate-200/70 focus:bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero & Filter Controls */}
      <div className="bg-white py-10 px-4 sm:px-6 border-b border-slate-200">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="text-center max-w-3xl mx-auto space-y-2.5">
            <span
              style={{ fontFamily: "'Plus Jakarta Sans', Inter, sans-serif" }}
              className="inline-flex items-center justify-center text-[13px] sm:text-[15px] font-black uppercase tracking-wider bg-blue-600 text-white px-5 py-2 rounded-full shadow-md shadow-blue-600/20 border border-blue-500"
            >
              {RESUME_TEMPLATES.length} Unique Layouts × 6 Curated Colors Each (324+ Styles)
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Pick Any CV Design &amp; Customize Its Color Live
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm">
              Click any of the 6 color dots on a design card to preview the style live, inspect it full-size, or apply it to your resume in 1 click.
            </p>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                selectedCategory === "All"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Designs ({categoryCounts["All"]})
            </button>
            {TEMPLATE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat} ({categoryCounts[cat] || 0})
              </button>
            ))}
          </div>

          {/* Layout Structure Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Layout:
              </span>
              {LAYOUT_FILTERS.map((layoutOpt) => (
                <button
                  key={layoutOpt}
                  type="button"
                  onClick={() => setSelectedLayout(layoutOpt)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border ${
                    selectedLayout === layoutOpt
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {layoutOpt}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-500 font-medium">
              Showing{" "}
              <strong className="text-slate-900">{filtered.length}</strong> of{" "}
              {RESUME_TEMPLATES.length} designs
            </div>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-14 text-center space-y-3">
            <p className="text-base font-bold text-slate-800">
              No matching CV designs found
            </p>
            <p className="text-xs text-slate-500">
              Try clearing your search or switching category/layout filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((tmpl) => {
              const isCurrent = customization.templateId === tmpl.id;
              const activeHex = getSelectedColor(tmpl);

              return (
                <div
                  key={tmpl.id}
                  className={`bg-white rounded-2xl border-2 overflow-hidden flex flex-col justify-between transition group shadow-xs hover:shadow-xl ${
                    isCurrent
                      ? "border-blue-600 ring-2 ring-blue-600/15"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {/* Live Visual Miniature Preview Stage */}
                  <div className="relative bg-slate-100/90 px-4 pt-3 pb-4 border-b border-slate-200/80 space-y-2.5">
                    {/* Unobstructed Top Badge Strip */}
                    <div className="flex items-center justify-between gap-2 min-h-[22px]">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold">
                          {tmpl.layoutBadge}
                        </span>
                        {tmpl.recommended && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold shadow-2xs">
                            TOP
                          </span>
                        )}
                      </div>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow-2xs flex items-center gap-1">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}
                    </div>

                    <div
                      onClick={() => setPreviewModalTemplate(tmpl)}
                      className="rounded-md overflow-hidden shadow-md border border-slate-200 cursor-pointer relative"
                    >
                      <TemplateMiniPreview
                        template={tmpl}
                        data={getTemplatePreviewResume(tmpl.id)}
                        accentColor={activeHex}
                      />

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 transition flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewModalTemplate(tmpl);
                          }}
                          className="px-3 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-lg hover:bg-slate-100 flex items-center gap-1.5 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Full Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectTemplate(tmpl, activeHex);
                          }}
                          className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold shadow-lg hover:bg-blue-700 flex items-center gap-1.5 transition"
                        >
                          <span>Use Design</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Details + Per-Template 6 Color Swatches */}
                  <div className="p-5 flex flex-col grow justify-between space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {tmpl.category}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                          <ShieldCheck className="w-3 h-3" />
                          ATS Ready
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {tmpl.name}
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {tmpl.tagline}
                      </p>
                    </div>

                    {/* 6 Tailored Color Swatches */}
                    <div className="space-y-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-semibold text-slate-500 truncate pr-2">
                          Color:{" "}
                          <strong className="text-slate-700">
                            {tmpl.colors.find(
                              (c) => c.hex.toLowerCase() === activeHex.toLowerCase()
                            )?.name || "Custom"}
                          </strong>
                        </span>
                        <div className="flex items-center gap-1.5">
                          {tmpl.colors.map((c) => {
                            const isPicked =
                              activeHex.toLowerCase() === c.hex.toLowerCase();
                            return (
                              <button
                                key={c.hex}
                                type="button"
                                title={c.name}
                                aria-label={`Preview ${tmpl.name} in ${c.name}`}
                                onClick={() =>
                                  handlePickCardColor(tmpl.id, c.hex)
                                }
                                className={`w-5 h-5 rounded-full transition-transform border border-black/15 ${
                                  isPicked
                                    ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                                    : "hover:scale-110"
                                }`}
                                style={{ backgroundColor: c.hex }}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewModalTemplate(tmpl)}
                          className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Zoom</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectTemplate(tmpl, activeHex)}
                          className={`grow py-2 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                            isCurrent
                              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                              : "bg-slate-900 hover:bg-blue-600 text-white"
                          }`}
                        >
                          <span>
                            {isCurrent ? "Continue Editing" : "Use This Design"}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Full-Size Live Preview Modal */}
      {previewModalTemplate && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setPreviewModalTemplate(null)}
        >
          <div
            className="bg-slate-100 rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-white border-b border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">
                    {previewModalTemplate.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold">
                    {previewModalTemplate.layoutBadge}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {previewModalTemplate.tagline}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* 6 Color Swatches in Modal */}
                <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
                  {previewModalTemplate.colors.map((c) => {
                    const modalHex = getSelectedColor(previewModalTemplate);
                    const isPicked =
                      modalHex.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onClick={() =>
                          handlePickCardColor(previewModalTemplate.id, c.hex)
                        }
                        className={`w-5 h-5 rounded-full transition-transform border border-black/15 ${
                          isPicked
                            ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                            : "hover:scale-110"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                  <label
                    title="Pick any custom color"
                    className="w-5 h-5 rounded-full border border-dashed border-slate-400 flex items-center justify-center text-[10px] font-bold text-slate-600 cursor-pointer hover:border-blue-600 hover:text-blue-600 bg-white overflow-hidden"
                  >
                    <span>+</span>
                    <input
                      type="color"
                      value={getSelectedColor(previewModalTemplate)}
                      onChange={(e) =>
                        handlePickCardColor(
                          previewModalTemplate.id,
                          e.target.value
                        )
                      }
                      className="sr-only"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const chosenHex = getSelectedColor(previewModalTemplate);
                    setPreviewModalTemplate(null);
                    handleSelectTemplate(previewModalTemplate, chosenHex);
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-blue-500/20"
                >
                  <span>Use This Design</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewModalTemplate(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Full A4 Scrollable Preview */}
            <div className="grow overflow-y-auto p-6 flex justify-center">
              <ResumeTemplateRenderer
                template={previewModalTemplate}
                data={getTemplatePreviewResume(previewModalTemplate.id)}
                accentColor={getSelectedColor(previewModalTemplate)}
                className="w-full max-w-[794px] min-h-[1123px] shadow-2xl rounded-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
