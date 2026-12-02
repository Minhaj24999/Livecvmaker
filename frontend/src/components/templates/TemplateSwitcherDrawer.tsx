import React, { useEffect, useMemo, useState } from "react";
import { X, Search, Check, Layers, Palette } from "lucide-react";
import { useResumeStore } from "../../store/useResumeStore";
import { getTemplatePreviewResume } from "../../data/templatePreviewData";
import {
  RESUME_TEMPLATES,
  TEMPLATE_CATEGORIES,
  getTemplateById,
} from "../../data/templates";
import type { TemplateConfig } from "../../data/templates";
import { TemplateMiniPreview } from "./TemplateMiniPreview";

interface TemplateSwitcherDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateSwitcherDrawer: React.FC<TemplateSwitcherDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const { customization, setTemplate, setAccentColor, setCurrentView } =
    useResumeStore();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [cardColors, setCardColors] = useState<Record<string, string>>({});

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESUME_TEMPLATES.filter((t) => {
      if (selectedCategory !== "All" && t.category !== selectedCategory) {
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
  }, [search, selectedCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTemplate = getTemplateById(customization.templateId);

  const getColorForCard = (tmpl: TemplateConfig) => {
    if (customization.templateId === tmpl.id) return customization.accentColor;
    if (cardColors[tmpl.id]) return cardColors[tmpl.id];
    return tmpl.defaultColor;
  };

  const handleApply = (tmpl: TemplateConfig, color: string) => {
    setTemplate(tmpl.id, color);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      {/* Slide-over Panel */}
      <div className="relative z-10 w-full max-w-2xl bg-slate-50 h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span>Choose CV Design</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                {RESUME_TEMPLATES.length} Designs
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Active: <strong className="text-slate-700">{activeTemplate.name}</strong> — each design has 6 custom colors
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                setCurrentView("templates");
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              Full Gallery
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close design switcher"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="bg-white border-b border-slate-200 px-5 py-3 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 54 designs (e.g. sidebar, dark, minimal, executive, timeline, tech)..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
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
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition ${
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

        {/* Active Template Color Bar */}
        <div className="bg-blue-50/70 border-b border-blue-100 px-5 py-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-blue-600" />
            <span>{activeTemplate.name} Colors:</span>
          </span>
          <div className="flex items-center gap-1.5">
            {activeTemplate.colors.map((c) => (
              <button
                key={c.hex}
                type="button"
                title={c.name}
                onClick={() => {
                  setCardColors((prev) => ({ ...prev, [activeTemplate.id]: c.hex }));
                  setAccentColor(c.hex);
                }}
                className={`w-5 h-5 rounded-full transition-transform border border-black/15 ${
                  customization.accentColor.toLowerCase() === c.hex.toLowerCase()
                    ? "ring-2 ring-offset-2 ring-blue-600 scale-110"
                    : "hover:scale-110"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
            <label
              title="Custom color"
              className="w-5 h-5 rounded-full border border-dashed border-slate-400 flex items-center justify-center text-[10px] font-bold text-slate-600 cursor-pointer hover:border-blue-600 hover:text-blue-600 bg-white overflow-hidden"
            >
              <span>+</span>
              <input
                type="color"
                value={customization.accentColor}
                onChange={(e) => {
                  const val = e.target.value;
                  setCardColors((prev) => ({ ...prev, [activeTemplate.id]: val }));
                  setAccentColor(val);
                }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* Grid of Live Miniature Previews */}
        <div className="grow overflow-y-auto p-4">
          {filteredTemplates.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-xs">
              No designs match &ldquo;{search}&rdquo;. Try another keyword.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filteredTemplates.map((tmpl) => {
                const isActive = customization.templateId === tmpl.id;
                const selectedHex = getColorForCard(tmpl);

                return (
                  <div
                    key={tmpl.id}
                    className={`bg-white rounded-xl border-2 overflow-hidden flex flex-col transition hover:shadow-lg ${
                      isActive
                        ? "border-blue-600 ring-2 ring-blue-600/15"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {/* Live Mini A4 Preview */}
                    <div
                      onClick={() => handleApply(tmpl, selectedHex)}
                      className="relative bg-slate-100 p-2 cursor-pointer group"
                    >
                      <div className="rounded-sm overflow-hidden shadow-xs border border-slate-200/80">
                        <TemplateMiniPreview
                          template={tmpl}
                          data={getTemplatePreviewResume(tmpl.id)}
                          accentColor={selectedHex}
                        />
                      </div>

                      {isActive && (
                        <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold shadow-md flex items-center gap-1">
                          <Check className="w-3 h-3" /> Active
                        </span>
                      )}

                      {!isActive && tmpl.recommended && (
                        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-white/95 text-blue-700 text-[9px] font-bold shadow-xs border border-blue-100">
                          Popular
                        </span>
                      )}
                    </div>

                    {/* Meta + 6 Color Swatches */}
                    <div className="p-3 space-y-2">
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {tmpl.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 truncate">
                            {tmpl.layoutBadge}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApply(tmpl, selectedHex)}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold shrink-0 transition ${
                            isActive
                              ? "bg-blue-600 text-white"
                              : "bg-slate-900 hover:bg-blue-600 text-white"
                          }`}
                        >
                          {isActive ? "Selected" : "Apply"}
                        </button>
                      </div>

                      {/* 6 Per-Template Colors */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                        <div className="flex items-center gap-1">
                          {tmpl.colors.map((c) => {
                            const isPicked =
                              selectedHex.toLowerCase() === c.hex.toLowerCase();
                            return (
                              <button
                                key={c.hex}
                                type="button"
                                title={c.name}
                                onClick={() => {
                                  setCardColors((prev) => ({
                                    ...prev,
                                    [tmpl.id]: c.hex,
                                  }));
                                  if (isActive) {
                                    setAccentColor(c.hex);
                                  }
                                }}
                                className={`w-4 h-4 rounded-full transition-transform border border-black/15 ${
                                  isPicked
                                    ? "ring-2 ring-offset-1 ring-slate-900 scale-110"
                                    : "hover:scale-110"
                                }`}
                                style={{ backgroundColor: c.hex }}
                              />
                            );
                          })}
                        </div>
                        <span className="text-[9.5px] text-slate-400 font-medium">
                          {tmpl.colors.length} colors
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
