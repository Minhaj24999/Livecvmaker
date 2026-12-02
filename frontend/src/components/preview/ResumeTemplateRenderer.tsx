import React from "react";
import { Mail, Phone, MapPin, Globe, Link2, Code2, Check } from "lucide-react";
import type { ResumeData } from "../../types/resume";
import { FONT_PAIR_MAP } from "../../data/templates";
import type { TemplateConfig } from "../../data/templates";
import {
  normalizeHex,
  hexToRgba,
  darkenHex,
  getContrastText,
  getReadableAccentOnWhite,
  getReadableAccentOnDark,
  getInitials,
} from "../../utils/colorUtils";

export interface ResumeTemplateRendererProps {
  template: TemplateConfig;
  data: ResumeData;
  accentColor?: string;
  spacing?: "compact" | "normal" | "relaxed";
  id?: string;
  className?: string;
}

const SKILL_LEVEL_PERCENT: Record<string, number> = {
  Beginner: 35,
  Intermediate: 62,
  Advanced: 82,
  Expert: 96,
};

const SKILL_LEVEL_DOTS: Record<string, number> = {
  Beginner: 2,
  Intermediate: 3,
  Advanced: 4,
  Expert: 5,
};

function parseDescriptionLines(description: string): string[] {
  if (!description) return [];
  return description
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export const ResumeTemplateRenderer: React.FC<ResumeTemplateRendererProps> = React.memo(
  ({ template, data, accentColor, spacing = "normal", id, className = "" }) => {
    const accent = normalizeHex(accentColor || template.defaultColor);
    const accentText = getReadableAccentOnWhite(accent);
    const accentDark = darkenHex(accentText, 0.24);
    const accentTint = hexToRgba(accentText, 0.08);
    const accentTintMed = hexToRgba(accentText, 0.14);
    const accentBorder = hexToRgba(accentText, 0.30);
    const contrastOnAccent = getContrastText(accent);
    const isLightContrast = contrastOnAccent === "#ffffff";
    const onAccentBorder = isLightContrast
      ? "rgba(255,255,255,0.65)"
      : "rgba(15,23,42,0.35)";
    const onAccentDivider = isLightContrast
      ? "rgba(255,255,255,0.22)"
      : "rgba(15,23,42,0.18)";
    const onAccentPillBg = isLightContrast
      ? "rgba(255,255,255,0.16)"
      : "rgba(15,23,42,0.10)";
    const darkBannerAccent = getReadableAccentOnDark(accent);

    const fonts = FONT_PAIR_MAP[template.fontPair];
    const {
      contact,
      summary,
      experience = [],
      education = [],
      skills = [],
      projects = [],
      languages = [],
      certifications = [],
    } = data;

    const fullName = contact.fullName || "Your Full Name";
    const jobTitle = contact.jobTitle || "Your Target Job Title";
    const location = [contact.city, contact.country].filter(Boolean).join(", ");
    const initials = getInitials(fullName);

    // Effective vertical spacing driven by template density + user spacing override
    const sectionGap =
      spacing === "compact" || template.density === "compact"
        ? "space-y-4"
        : spacing === "relaxed" || template.density === "airy"
        ? "space-y-6"
        : "space-y-5";

    const itemGap =
      spacing === "compact" || template.density === "compact"
        ? "space-y-2.5"
        : "space-y-3.5";

    const photoRadius =
      template.photoShape === "circle"
        ? "rounded-full"
        : template.photoShape === "rounded"
        ? "rounded-xl"
        : "rounded-sm";

    // Contact entries helper
    const contactEntries = [
      contact.email ? { icon: Mail, text: contact.email } : null,
      contact.phone ? { icon: Phone, text: contact.phone } : null,
      location ? { icon: MapPin, text: location } : null,
      contact.linkedin ? { icon: Link2, text: contact.linkedin } : null,
      contact.github ? { icon: Code2, text: contact.github } : null,
      contact.website ? { icon: Globe, text: contact.website } : null,
    ].filter(Boolean) as { icon: React.ElementType; text: string }[];

    // =========================================================================
    // SECTION HEADING RENDERER (10 distinct styles)
    // =========================================================================
    let sectionCounter = 0;
    const renderHeading = (
      title: string,
      opts?: { onDark?: boolean; indexOverride?: number }
    ) => {
      sectionCounter += 1;
      const num = String(opts?.indexOverride ?? sectionCounter).padStart(2, "0");
      const onDark = Boolean(opts?.onDark);

      if (onDark) {
        const darkTitleColor = isLightContrast ? "#ffffff" : "#0f172a";
        const darkRuleColor = isLightContrast
          ? "rgba(255,255,255,0.28)"
          : "rgba(15,23,42,0.22)";
        return (
          <div className="mb-2.5">
            <h2
              className="text-[11px] font-bold uppercase tracking-[0.14em] pb-1 border-b"
              style={{
                fontFamily: fonts.heading,
                color: darkTitleColor,
                borderColor: darkRuleColor,
              }}
            >
              {title}
            </h2>
          </div>
        );
      }

      switch (template.sectionHeadingStyle) {
        case "thick-short-bar":
          return (
            <div className="mb-3">
              <h2
                className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-slate-900"
                style={{ fontFamily: fonts.heading }}
              >
                {title}
              </h2>
              <div
                className="w-9 h-[3px] mt-1 rounded-full"
                style={{ backgroundColor: accent }}
              />
            </div>
          );

        case "left-border-pill":
          return (
            <div
              className="mb-3 px-2.5 py-1 border-l-[3.5px] rounded-r-sm"
              style={{
                borderColor: accentText,
                backgroundColor: accentTint,
              }}
            >
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.12em]"
                style={{ fontFamily: fonts.heading, color: accentText }}
              >
                {title}
              </h2>
            </div>
          );

        case "solid-badge":
          return (
            <div className="mb-3 flex items-center gap-2.5">
              <h2
                className="px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em] rounded-xs shrink-0"
                style={{
                  fontFamily: fonts.heading,
                  backgroundColor: accent,
                  color: contrastOnAccent,
                }}
              >
                {title}
              </h2>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
          );

        case "double-rule":
          return (
            <div
              className="mb-3 py-1 border-y"
              style={{ borderColor: accentBorder }}
            >
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.16em]"
                style={{ fontFamily: fonts.heading, color: accentText }}
              >
                {title}
              </h2>
            </div>
          );

        case "icon-accent":
          return (
            <div className="mb-3 flex items-center gap-2">
              <span
                className="w-2 h-2 rotate-45 shrink-0"
                style={{ backgroundColor: accentText }}
              />
              <h2
                className="text-[11.5px] font-extrabold uppercase tracking-[0.1em] text-slate-900 shrink-0"
                style={{ fontFamily: fonts.heading }}
              >
                {title}
              </h2>
              <div
                className="h-px flex-1"
                style={{ backgroundColor: accentBorder }}
              />
            </div>
          );

        case "mono-comment":
          return (
            <div className="mb-2.5 flex items-center gap-2">
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.08em]"
                style={{ fontFamily: fonts.mono, color: accentText }}
              >
                {"// "}
                {title.replace(/\s+/g, "_")}
              </h2>
              <div className="h-px flex-1 border-b border-dashed border-slate-300" />
            </div>
          );

        case "numbered":
          return (
            <div className="mb-3 flex items-center gap-2 border-b border-slate-200 pb-1">
              <span
                className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-xs"
                style={{
                  fontFamily: fonts.mono,
                  backgroundColor: accentTintMed,
                  color: accentText,
                }}
              >
                {num}
              </span>
              <h2
                className="text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-slate-900"
                style={{ fontFamily: fonts.heading }}
              >
                {title}
              </h2>
            </div>
          );

        case "minimal-caps":
          return (
            <div className="mb-2.5">
              <h2
                className="text-[10px] font-bold uppercase tracking-[0.22em]"
                style={{ fontFamily: fonts.heading, color: accentText }}
              >
                {title}
              </h2>
            </div>
          );

        case "shaded-band":
          return (
            <div
              className="mb-3 px-3 py-1 rounded-xs"
              style={{ backgroundColor: accentTintMed }}
            >
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.13em]"
                style={{ fontFamily: fonts.heading, color: accentText }}
              >
                {title}
              </h2>
            </div>
          );

        case "accent-underline":
        default:
          return (
            <div
              className="mb-3 pb-1 border-b-[1.5px]"
              style={{ borderColor: accentBorder }}
            >
              <h2
                className="text-[11.5px] font-bold uppercase tracking-[0.12em]"
                style={{ fontFamily: fonts.heading, color: accentText }}
              >
                {title}
              </h2>
            </div>
          );
      }
    };

    // =========================================================================
    // HEADER RENDERER (12 distinct styles)
    // =========================================================================
    const renderPhoto = (sizeClass = "w-16 h-16", borderCol = accent) => {
      if (!contact.showPhoto || !contact.photoUrl) return null;
      return (
        <img
          src={contact.photoUrl}
          alt={fullName}
          className={`${sizeClass} ${photoRadius} object-cover object-top border-2 shadow-xs shrink-0`}
          style={{ borderColor: borderCol }}
        />
      );
    };

    const renderContactRow = (opts?: {
      centered?: boolean;
      lightText?: boolean;
      pillStyle?: boolean;
    }) => {
      const textColor = opts?.lightText
        ? isLightContrast
          ? "rgba(255,255,255,0.88)"
          : "rgba(15,23,42,0.82)"
        : "#475569";

      return (
        <div
          className={`flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[10.5px] ${
            opts?.centered ? "justify-center" : ""
          }`}
          style={{ color: textColor }}
        >
          {contactEntries.map((item, idx) => {
            const Icon = item.icon;
            if (opts?.pillStyle) {
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px]"
                  style={{
                    backgroundColor: opts.lightText
                      ? onAccentPillBg
                      : accentTint,
                    color: opts.lightText ? textColor : "#334155",
                  }}
                >
                  <Icon className="w-3 h-3 shrink-0 opacity-85" />
                  <span>{item.text}</span>
                </span>
              );
            }
            return (
              <span key={idx} className="inline-flex items-center gap-1">
                <Icon className="w-3 h-3 shrink-0 opacity-75" />
                <span>{item.text}</span>
              </span>
            );
          })}
        </div>
      );
    };

    const renderHeader = (opts?: {
      hideContact?: boolean;
      compactName?: boolean;
      hidePhoto?: boolean;
      hideMonogram?: boolean;
      inMainColumn?: boolean;
    }) => {
      const hideContact = Boolean(opts?.hideContact);
      const hidePhoto = Boolean(opts?.hidePhoto);
      const hideMonogram = Boolean(opts?.hideMonogram);
      const inMain = Boolean(opts?.inMainColumn);
      const nameSize = opts?.compactName ? "text-[24px]" : "text-[28px]";
      const bannerPad = inMain ? "px-6 py-5 rounded-lg" : "px-9 py-7";
      const headerPhoto = (sizeClass = "w-16 h-16", borderCol = accent) =>
        hidePhoto ? null : renderPhoto(sizeClass, borderCol);

      switch (template.headerStyle) {
        case "centered-rule":
          return (
            <div
              className="text-center pb-4 border-b-2"
              style={{ borderColor: accent }}
            >
              {!hidePhoto && contact.showPhoto && contact.photoUrl && (
                <div className="flex justify-center mb-2.5">
                  {renderPhoto("w-16 h-16", accentText)}
                </div>
              )}
              <h1
                className={`${nameSize} font-bold tracking-wide uppercase text-slate-900 leading-tight`}
                style={{ fontFamily: fonts.heading }}
              >
                {fullName}
              </h1>
              <p
                className="text-[13px] italic font-medium mt-1"
                style={{ color: accentText }}
              >
                {jobTitle}
              </p>
              {!hideContact && <div className="mt-2.5">{renderContactRow({ centered: true })}</div>}
            </div>
          );

        case "centered-monogram":
          return (
            <div className="text-center pb-4 border-b border-slate-200">
              {!hideMonogram && (
                <div className="flex justify-center mb-2.5">
                  {!hidePhoto && contact.showPhoto && contact.photoUrl ? (
                    renderPhoto("w-16 h-16", accentText)
                  ) : (
                    <div
                      className={`w-12 h-12 ${photoRadius} flex items-center justify-center text-sm font-black tracking-wider border-2`}
                      style={{
                        backgroundColor: accentTint,
                        borderColor: accentText,
                        color: accentText,
                        fontFamily: fonts.heading,
                      }}
                    >
                      {initials}
                    </div>
                  )}
                </div>
              )}
              <h1
                className={`${nameSize} font-bold tracking-tight text-slate-900 leading-tight`}
                style={{ fontFamily: fonts.heading }}
              >
                {fullName}
              </h1>
              <p
                className="text-[12px] font-bold uppercase tracking-[0.18em] mt-1"
                style={{ color: accentText }}
              >
                {jobTitle}
              </p>
              {!hideContact && <div className="mt-2.5">{renderContactRow({ centered: true })}</div>}
            </div>
          );

        case "banner-solid":
          return (
            <div
              className={bannerPad}
              style={{ backgroundColor: accent, color: contrastOnAccent }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1
                    className={`${inMain ? "text-[25px]" : "text-[30px]"} font-black tracking-tight leading-none`}
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                  <p className="text-[14px] font-semibold mt-1.5 opacity-90">
                    {jobTitle}
                  </p>
                </div>
                {headerPhoto("w-18 h-18", onAccentBorder)}
              </div>
              {!hideContact && (
                <div
                  className="mt-3.5 pt-3 border-t"
                  style={{ borderColor: onAccentDivider }}
                >
                  {renderContactRow({ lightText: true })}
                </div>
              )}
            </div>
          );

        case "banner-dark":
          return (
            <div
              className={`${bannerPad} bg-slate-900 text-white border-b-4`}
              style={{ borderColor: accent }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1
                    className={`${inMain ? "text-[25px]" : "text-[29px]"} font-extrabold tracking-tight leading-tight text-white`}
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                  <p
                    className="text-[13.5px] font-bold uppercase tracking-[0.12em] mt-1"
                    style={{ color: darkBannerAccent }}
                  >
                    {jobTitle}
                  </p>
                </div>
                {headerPhoto("w-18 h-18", darkBannerAccent)}
              </div>
              {!hideContact && (
                <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] text-slate-300">
                  {contactEntries.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <span key={idx} className="inline-flex items-center gap-1">
                        <Icon className="w-3 h-3 opacity-75" />
                        <span>{item.text}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );

        case "banner-gradient":
          return (
            <div
              className={bannerPad}
              style={{
                background: `linear-gradient(135deg, ${accent} 0%, ${darkenHex(accent, 0.22)} 100%)`,
                color: contrastOnAccent,
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1
                    className={`${inMain ? "text-[25px]" : "text-[30px]"} font-extrabold tracking-tight leading-tight`}
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                  <p className="text-[13.5px] font-medium mt-1 opacity-90">
                    {jobTitle}
                  </p>
                </div>
                {headerPhoto("w-18 h-18", onAccentBorder)}
              </div>
              {!hideContact && (
                <div className="mt-3.5">
                  {renderContactRow({ lightText: true, pillStyle: true })}
                </div>
              )}
            </div>
          );

        case "banner-angled":
          return (
            <div className={`relative overflow-hidden ${inMain ? "rounded-lg" : ""}`}>
              <div
                className={`${inMain ? "px-6 pt-5 pb-4" : "px-9 pt-7 pb-6"} relative`}
                style={{ backgroundColor: accent, color: contrastOnAccent }}
              >
                <div
                  className="absolute right-0 top-0 bottom-0 w-36 opacity-15 pointer-events-none"
                  style={{
                    background: `linear-gradient(125deg, transparent 40%, #000000 40%)`,
                  }}
                />
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div>
                    <h1
                      className={`${inMain ? "text-[24px]" : "text-[29px]"} font-black uppercase tracking-wide leading-tight`}
                      style={{ fontFamily: fonts.heading }}
                    >
                      {fullName}
                    </h1>
                    <p className="text-[13px] font-semibold mt-1 opacity-90">
                      {jobTitle}
                    </p>
                  </div>
                  {headerPhoto("w-18 h-18", onAccentBorder)}
                </div>
                {!hideContact && (
                  <div className="relative z-10 mt-3">
                    {renderContactRow({ lightText: true })}
                  </div>
                )}
              </div>
              <div className="h-1.5 w-full" style={{ backgroundColor: accentDark }} />
            </div>
          );

        case "left-accent-bar":
          return (
            <div
              className="pl-4 py-1.5 border-l-[5px] flex items-center justify-between gap-4"
              style={{ borderColor: accent }}
            >
              <div className="min-w-0">
                <h1
                  className={`${nameSize} font-extrabold tracking-tight text-slate-900 leading-tight`}
                  style={{ fontFamily: fonts.heading }}
                >
                  {fullName}
                </h1>
                <p
                  className="text-[13.5px] font-bold mt-0.5"
                  style={{ color: accentText }}
                >
                  {jobTitle}
                </p>
                {!hideContact && <div className="mt-2">{renderContactRow()}</div>}
              </div>
              {headerPhoto("w-16 h-16", accentText)}
            </div>
          );

        case "boxed-frame":
          return (
            <div
              className="p-5 rounded-md border-[1.5px] flex items-center justify-between gap-4"
              style={{ borderColor: accentBorder, backgroundColor: accentTint }}
            >
              <div className="min-w-0">
                <h1
                  className={`${nameSize} font-extrabold tracking-tight text-slate-900 leading-tight`}
                  style={{ fontFamily: fonts.heading }}
                >
                  {fullName}
                </h1>
                <p
                  className="text-[13px] font-bold mt-0.5 uppercase tracking-wider"
                  style={{ color: accentText }}
                >
                  {jobTitle}
                </p>
                {!hideContact && <div className="mt-2.5">{renderContactRow()}</div>}
              </div>
              {headerPhoto("w-16 h-16", accentText)}
            </div>
          );

        case "split-contact-right":
          return (
            <div className="pb-4 border-b border-slate-200 flex items-start justify-between gap-6">
              <div className="flex items-center gap-3.5 min-w-0">
                {headerPhoto("w-16 h-16", accentText)}
                <div>
                  <h1
                    className={`${nameSize} font-bold tracking-tight text-slate-900 leading-tight`}
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                  <p
                    className="text-[13px] font-semibold mt-0.5"
                    style={{
                      color: accentText,
                      fontFamily:
                        template.fontPair === "tech-mono" ? fonts.mono : fonts.body,
                    }}
                  >
                    {template.fontPair === "tech-mono" ? `> ${jobTitle}` : jobTitle}
                  </p>
                </div>
              </div>
              {!hideContact && (
                <div className="text-right text-[10px] text-slate-600 space-y-0.5 shrink-0 max-w-[260px]">
                  {contactEntries.slice(0, 5).map((item, idx) => (
                    <p key={idx} className="truncate">
                      {item.text}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );

        case "top-stripe-ribbon":
          return (
            <div className="pb-4 border-b border-slate-200">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span
                    className="inline-block text-[9.5px] font-bold uppercase tracking-[0.18em] px-2 py-0.5 rounded-full mb-1.5"
                    style={{ backgroundColor: accentTintMed, color: accentText }}
                  >
                    {jobTitle}
                  </span>
                  <h1
                    className={`${nameSize} font-extrabold tracking-tight text-slate-900 leading-tight`}
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                </div>
                {headerPhoto("w-16 h-16", accentText)}
              </div>
              {!hideContact && <div className="mt-2.5">{renderContactRow()}</div>}
            </div>
          );

        case "editorial-oversized":
          return (
            <div className="pb-4 border-b border-slate-300">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h1
                    className="text-[35px] font-black tracking-tight text-slate-900 leading-none"
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                  <p
                    className="text-[11.5px] font-bold uppercase tracking-[0.26em] mt-2"
                    style={{ color: accentText }}
                  >
                    {jobTitle}
                  </p>
                </div>
                {headerPhoto("w-16 h-16", accentText)}
              </div>
              {!hideContact && (
                <div className="mt-3 pt-2.5 border-t border-slate-200">
                  {renderContactRow()}
                </div>
              )}
            </div>
          );

        case "underline-bold":
        default:
          return (
            <div className="pb-4 border-b-2" style={{ borderColor: accent }}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1
                    className={`${nameSize} font-extrabold tracking-tight text-slate-900 leading-snug`}
                    style={{ fontFamily: fonts.heading }}
                  >
                    {fullName}
                  </h1>
                  <p
                    className="text-[14px] font-semibold mt-1.5"
                    style={{ color: accentText }}
                  >
                    {jobTitle}
                  </p>
                </div>
                {headerPhoto("w-16 h-16", accentText)}
              </div>
              {!hideContact && <div className="mt-2.5">{renderContactRow()}</div>}
            </div>
          );
      }
    };

    // =========================================================================
    // EXPERIENCE LIST RENDERER (6 distinct styles)
    // =========================================================================
    const renderExperienceList = () => {
      if (experience.length === 0) return null;

      return (
        <div className={itemGap}>
          {experience.map((exp) => {
            const endLabel = exp.isCurrent ? "Present" : (exp.endDate || "").trim();
            const startLabel = (exp.startDate || "").trim();
            const dateStr = [startLabel, endLabel].filter(Boolean).join(" – ");
            const lines = parseDescriptionLines(exp.description);

            const renderDesc = () =>
              lines.length > 0 ? (
                <ul className="mt-1.5 space-y-0.5 text-[11px] text-slate-700 leading-[1.45]">
                  {lines.map((line, idx) => {
                    const clean = line.replace(/^[•\-*–—]\s*/, "");
                    return (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span
                          className="mt-[6px] w-1 h-1 rounded-full shrink-0"
                          style={{ backgroundColor: accentText }}
                        />
                        <span>{clean}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : null;

            switch (template.experienceStyle) {
              case "timeline-dots":
                return (
                  <div
                    key={exp.id}
                    className="relative pl-4 border-l-[1.5px]"
                    style={{ borderColor: accentBorder }}
                  >
                    <span
                      className="absolute -left-[5px] top-[4px] w-2 h-2 rounded-full ring-2 ring-white"
                      style={{ backgroundColor: accentText }}
                    />
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="text-[12.5px] font-bold text-slate-900">
                        {exp.position || "Role"}
                      </h3>
                      <span
                        className="text-[10px] font-semibold shrink-0"
                        style={{ color: accentText }}
                      >
                        {dateStr}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-600">
                      {exp.company}
                      {exp.city ? ` • ${exp.city}` : ""}
                    </p>
                    {renderDesc()}
                  </div>
                );

              case "timeline-squares":
                return (
                  <div
                    key={exp.id}
                    className="relative pl-4 border-l-[1.5px] border-slate-200"
                  >
                    <span
                      className="absolute -left-[4.5px] top-[5px] w-2 h-2 rotate-45"
                      style={{ backgroundColor: accentText }}
                    />
                    <div className="flex justify-between items-center gap-2">
                      <h3 className="text-[12.5px] font-bold text-slate-900">
                        {exp.position || "Role"}
                      </h3>
                      <span
                        className="text-[9.5px] font-bold px-2 py-0.5 rounded-xs shrink-0"
                        style={{ backgroundColor: accentTint, color: accentText }}
                      >
                        {dateStr}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-600">
                      {exp.company}
                      {exp.city ? ` — ${exp.city}` : ""}
                    </p>
                    {renderDesc()}
                  </div>
                );

              case "card-bordered":
                return (
                  <div
                    key={exp.id}
                    className="p-3 rounded-sm border border-slate-200/80 border-l-[3px] bg-slate-50/50"
                    style={{ borderLeftColor: accentText }}
                  >
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="text-[12.5px] font-bold text-slate-900">
                        {exp.position || "Role"}
                      </h3>
                      <span className="text-[10px] font-medium text-slate-500 shrink-0">
                        {dateStr}
                      </span>
                    </div>
                    <p
                      className="text-[11px] font-semibold"
                      style={{ color: accentText }}
                    >
                      {exp.company}
                      {exp.city ? ` · ${exp.city}` : ""}
                    </p>
                    {renderDesc()}
                  </div>
                );

              case "date-column":
                return (
                  <div
                    key={exp.id}
                    className="grid grid-cols-12 gap-3 items-start"
                  >
                    <div className="col-span-3 pt-0.5">
                      <p
                        className="text-[10px] font-bold"
                        style={{ color: accentText }}
                      >
                        {dateStr}
                      </p>
                      {exp.city && (
                        <p className="text-[9.5px] text-slate-400 mt-0.5">
                          {exp.city}
                        </p>
                      )}
                    </div>
                    <div className="col-span-9">
                      <h3 className="text-[12.5px] font-bold text-slate-900">
                        {exp.position || "Role"}
                      </h3>
                      <p className="text-[11px] italic font-medium text-slate-600">
                        {exp.company}
                      </p>
                      {renderDesc()}
                    </div>
                  </div>
                );

              case "compact-inline":
                return (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline gap-2">
                      <div className="text-[12px] text-slate-900">
                        <span className="font-bold">{exp.position || "Role"}</span>
                        {exp.company && (
                          <span className="text-slate-600 font-semibold">
                            {" "}
                            @ {exp.company}
                          </span>
                        )}
                        {exp.city && (
                          <span className="text-slate-400 text-[10.5px]">
                            {" "}
                            ({exp.city})
                          </span>
                        )}
                      </div>
                      <span
                        className="text-[10px] text-slate-500 shrink-0"
                        style={{
                          fontFamily:
                            template.fontPair === "tech-mono"
                              ? fonts.mono
                              : fonts.body,
                        }}
                      >
                        {dateStr}
                      </span>
                    </div>
                    {renderDesc()}
                  </div>
                );

              case "standard":
              default:
                return (
                  <div key={exp.id}>
                    <div className="flex justify-between items-baseline gap-2">
                      <h3 className="text-[12.5px] font-bold text-slate-900">
                        {exp.position || "Role"}
                      </h3>
                      <span className="text-[10px] font-medium text-slate-500 shrink-0">
                        {dateStr}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] font-semibold text-slate-600">
                      <span>{exp.company}</span>
                      {exp.city && (
                        <span className="text-[10px] font-normal text-slate-400">
                          {exp.city}
                        </span>
                      )}
                    </div>
                    {renderDesc()}
                  </div>
                );
            }
          })}
        </div>
      );
    };

    // =========================================================================
    // SKILLS RENDERER (7 distinct styles — adapts to sidebar & dark bg)
    // =========================================================================
    const renderSkillsList = (opts?: { compactColumn?: boolean; onDark?: boolean }) => {
      if (skills.length === 0) return null;
      const inSidebar = Boolean(opts?.compactColumn);
      const onDark = Boolean(opts?.onDark);

      const darkPrimaryText = isLightContrast ? "#ffffff" : "#0f172a";
      const darkSoftBg = isLightContrast
        ? "rgba(255,255,255,0.16)"
        : "rgba(15,23,42,0.12)";
      const darkTrackBg = isLightContrast
        ? "rgba(255,255,255,0.22)"
        : "rgba(15,23,42,0.18)";

      switch (template.skillsStyle) {
        case "bars":
          return (
            <div
              className={`grid ${
                inSidebar ? "grid-cols-1 gap-2" : "grid-cols-2 gap-x-6 gap-y-2"
              }`}
            >
              {skills.map((s) => {
                const pct = SKILL_LEVEL_PERCENT[s.level] ?? 75;
                return (
                  <div key={s.id} className="space-y-1">
                    <div className="flex justify-between text-[10.5px]">
                      <span
                        className="font-semibold"
                        style={{ color: onDark ? darkPrimaryText : "#1e293b" }}
                      >
                        {s.name}
                      </span>
                      <span
                        className="text-[9.5px] opacity-70"
                        style={{ color: onDark ? darkPrimaryText : "#64748b" }}
                      >
                        {s.level}
                      </span>
                    </div>
                    <div
                      className="h-1.5 w-full rounded-full overflow-hidden"
                      style={{
                        backgroundColor: onDark ? darkTrackBg : "#e2e8f0",
                      }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: onDark ? darkPrimaryText : accentText,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          );

        case "dots":
          return (
            <div
              className={`grid ${
                inSidebar ? "grid-cols-1 gap-1.5" : "grid-cols-2 gap-x-6 gap-y-1.5"
              }`}
            >
              {skills.map((s) => {
                const filled = SKILL_LEVEL_DOTS[s.level] ?? 4;
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-2 text-[10.5px]"
                  >
                    <span
                      className="font-medium truncate"
                      style={{ color: onDark ? darkPrimaryText : "#1e293b" }}
                    >
                      {s.name}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor:
                              dot <= filled
                                ? onDark
                                  ? darkPrimaryText
                                  : accentText
                                : onDark
                                ? darkTrackBg
                                : "#cbd5e1",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          );

        case "pills-solid":
          return (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s.id}
                  className="px-2.5 py-0.5 rounded-xs text-[10px] font-semibold"
                  style={{
                    backgroundColor: onDark ? darkSoftBg : accent,
                    color: onDark ? darkPrimaryText : contrastOnAccent,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          );

        case "pills-outline":
          return (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s.id}
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold border"
                  style={{
                    borderColor: onDark ? darkTrackBg : accentBorder,
                    color: onDark ? darkPrimaryText : accentText,
                    backgroundColor: onDark ? "transparent" : "#ffffff",
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          );

        case "grid-check":
          return (
            <div
              className={`grid ${
                inSidebar ? "grid-cols-1 gap-1" : "grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5"
              }`}
            >
              {skills.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-1.5 text-[10.5px]"
                  style={{ color: onDark ? darkPrimaryText : "#334155" }}
                >
                  <Check
                    className="w-3 h-3 shrink-0"
                    style={{ color: onDark ? darkPrimaryText : accentText }}
                  />
                  <span className="truncate font-medium">{s.name}</span>
                </div>
              ))}
            </div>
          );

        case "inline-bullets":
          return (
            <p
              className="text-[11px] leading-relaxed"
              style={{
                color: onDark ? darkPrimaryText : "#334155",
                fontFamily:
                  template.fontPair === "tech-mono" ? fonts.mono : fonts.body,
              }}
            >
              {template.fontPair === "tech-mono"
                ? `[ ${skills.map((s) => `"${s.name}"`).join(", ")} ]`
                : skills.map((s) => s.name).join("  •  ")}
            </p>
          );

        case "pills-soft":
        default:
          return (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s.id}
                  className="px-2.5 py-0.5 rounded-sm text-[10px] font-semibold"
                  style={{
                    backgroundColor: onDark ? darkSoftBg : accentTint,
                    color: onDark ? darkPrimaryText : accentDark,
                    border: onDark
                      ? `1px solid ${darkTrackBg}`
                      : `1px solid ${accentBorder}`,
                  }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          );
      }
    };

    // =========================================================================
    // EDUCATION, PROJECTS, LANGUAGES, CERTIFICATIONS RENDERERS
    // =========================================================================
    const renderEducationList = (opts?: { compact?: boolean; onDark?: boolean }) => {
      if (education.length === 0) return null;
      const onDark = Boolean(opts?.onDark);
      const primaryColor = onDark
        ? isLightContrast
          ? "#ffffff"
          : "#0f172a"
        : "#0f172a";
      const secondaryColor = onDark
        ? isLightContrast
          ? "rgba(255,255,255,0.8)"
          : "rgba(15,23,42,0.75)"
        : "#475569";

      return (
        <div className="space-y-2.5">
          {education.map((edu) => (
            <div
              key={edu.id}
              className={
                opts?.compact ? "space-y-0.5" : "flex justify-between items-start gap-3"
              }
            >
              <div>
                <h3
                  className="text-[11.5px] font-bold leading-snug"
                  style={{ color: primaryColor }}
                >
                  {edu.degree}
                  {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}
                </h3>
                <p
                  className="text-[10.5px]"
                  style={{ color: secondaryColor }}
                >
                  {edu.institution}
                </p>
              </div>
              <div
                className={opts?.compact ? "text-[10px]" : "text-right text-[10px] shrink-0"}
                style={{ color: secondaryColor }}
              >
                <span>{edu.graduationDate}</span>
                {edu.gpa && (
                  <span className={opts?.compact ? " ml-2" : " block"}>
                    GPA: {edu.gpa}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      );
    };

    const renderProjectsList = () => {
      if (projects.length === 0) return null;
      return (
        <div className="space-y-2.5">
          {projects.map((proj) => (
            <div key={proj.id} className="text-[11px]">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-bold text-slate-900 text-[12px]">
                  {proj.title}
                </span>
                {proj.link && (
                  <span
                    className="text-[10px] break-all"
                    style={{ color: accentText, fontFamily: fonts.mono }}
                  >
                    {proj.link}
                  </span>
                )}
              </div>
              {proj.description && (
                <p className="text-slate-600 leading-relaxed mt-0.5">
                  {proj.description}
                </p>
              )}
            </div>
          ))}
        </div>
      );
    };

    const renderSidebarContact = (onDark: boolean) => {
      const textColor = onDark
        ? isLightContrast
          ? "rgba(255,255,255,0.9)"
          : "rgba(15,23,42,0.85)"
        : "#334155";
      const iconColor = onDark
        ? isLightContrast
          ? "rgba(255,255,255,0.75)"
          : "rgba(15,23,42,0.65)"
        : accentText;

      return (
        <div className="space-y-1.5 text-[10.5px]" style={{ color: textColor }}>
          {contactEntries.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-start gap-2 break-all">
                <Icon
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: iconColor }}
                />
                <span className="leading-snug">{item.text}</span>
              </div>
            );
          })}
        </div>
      );
    };

    const renderMetaExtras = (opts?: { onDark?: boolean; stacked?: boolean }) => {
      const hasLang = languages && languages.length > 0;
      const hasCert = certifications && certifications.length > 0;
      if (!hasLang && !hasCert) return null;
      const onDark = Boolean(opts?.onDark);
      const textColor = onDark
        ? isLightContrast
          ? "rgba(255,255,255,0.86)"
          : "rgba(15,23,42,0.8)"
        : "#334155";

      if (opts?.stacked) {
        return (
          <>
            {hasCert && (
              <div>
                {renderHeading("Certifications", { onDark })}
                <ul className="space-y-1 text-[10.5px]" style={{ color: textColor }}>
                  {certifications.map((c, i) => (
                    <li key={i} className="leading-snug">
                      • {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {hasLang && (
              <div>
                {renderHeading("Languages", { onDark })}
                <p className="text-[10.5px] leading-relaxed" style={{ color: textColor }}>
                  {languages.join(" • ")}
                </p>
              </div>
            )}
          </>
        );
      }

      return (
        <div
          className={`grid ${
            hasLang && hasCert ? "grid-cols-2 gap-6" : "grid-cols-1"
          }`}
        >
          {hasCert && (
            <div>
              {renderHeading("Certifications")}
              <p className="text-[11px] text-slate-700 leading-relaxed">
                {certifications.join("  •  ")}
              </p>
            </div>
          )}
          {hasLang && (
            <div>
              {renderHeading("Languages")}
              <p className="text-[11px] text-slate-700 leading-relaxed">
                {languages.join("  •  ")}
              </p>
            </div>
          )}
        </div>
      );
    };

    // =========================================================================
    // PAGE DECORATIONS OVERLAY (7 distinct accents)
    // =========================================================================
    const renderPageDecorations = () => {
      switch (template.pageDecoration) {
        case "top-bar":
          return (
            <div
              className="absolute top-0 left-0 right-0 h-2 z-20 pointer-events-none"
              style={{ backgroundColor: accent }}
            />
          );
        case "top-bottom-bar":
          return (
            <>
              <div
                className="absolute top-0 left-0 right-0 h-1.5 z-20 pointer-events-none"
                style={{ backgroundColor: accent }}
              />
              <div
                className="absolute bottom-0 left-0 right-0 h-1.5 z-20 pointer-events-none"
                style={{ backgroundColor: accent }}
              />
            </>
          );
        case "left-edge-stripe":
          return (
            <div
              className="absolute top-0 bottom-0 left-0 w-2 z-20 pointer-events-none"
              style={{ backgroundColor: accent }}
            />
          );
        case "outer-border":
          return (
            <div
              className="absolute inset-3 border-[1.5px] pointer-events-none z-20"
              style={{ borderColor: accentBorder }}
            />
          );
        case "corner-accent": {
          const isTopBanner = template.headerStyle.startsWith("banner-");
          if (isTopBanner) {
            return (
              <div
                className="absolute bottom-0 right-0 w-14 h-14 pointer-events-none z-20 opacity-90"
                style={{
                  background: `linear-gradient(315deg, ${accent} 50%, transparent 50%)`,
                }}
              />
            );
          }
          return (
            <div
              className="absolute top-0 right-0 w-12 h-12 pointer-events-none z-10 opacity-90"
              style={{
                background: `linear-gradient(225deg, ${accent} 50%, transparent 50%)`,
              }}
            />
          );
        }
        case "sidebar-accent-edge":
          return (
            <>
              <div
                className="absolute top-0 left-0 w-1/3 h-1.5 z-20 pointer-events-none"
                style={{ backgroundColor: accent }}
              />
              <div
                className="absolute top-0 bottom-0 left-0 w-1 z-20 pointer-events-none"
                style={{ backgroundColor: accentBorder }}
              />
            </>
          );
        default:
          return null;
      }
    };

    // =========================================================================
    // 10 LAYOUT ARCHETYPES
    // =========================================================================
    const renderBodyByLayout = () => {
      const hasSidebarDark =
        template.layout === "sidebar-left-dark" ||
        template.layout === "sidebar-right-dark";

      // 1. SIDEBAR LEFT (DARK / TINT) & SIDEBAR RIGHT (DARK / TINT)
      if (
        template.layout === "sidebar-left-dark" ||
        template.layout === "sidebar-left-tint" ||
        template.layout === "sidebar-right-dark" ||
        template.layout === "sidebar-right-tint"
      ) {
        const isRight =
          template.layout === "sidebar-right-dark" ||
          template.layout === "sidebar-right-tint";

        const sidebarNode = (
          <aside
            className={`col-span-4 px-6 py-8 flex flex-col gap-5 ${
              hasSidebarDark
                ? ""
                : isRight
                ? "border-l"
                : "border-r"
            }`}
            style={{
              backgroundColor: hasSidebarDark ? accent : accentTint,
              borderColor: hasSidebarDark ? "transparent" : accentBorder,
              color: hasSidebarDark ? contrastOnAccent : "#1e293b",
            }}
          >
            {/* Avatar / Monogram Crest in Sidebar */}
            {contact.showPhoto && contact.photoUrl ? (
              <div className="flex justify-center">
                {renderPhoto(
                  "w-24 h-24",
                  hasSidebarDark ? onAccentBorder : accentText
                )}
              </div>
            ) : template.headerStyle === "centered-monogram" ? (
              <div className="flex justify-center">
                <div
                  className={`w-16 h-16 ${photoRadius} flex items-center justify-center text-lg font-black tracking-wider border-2`}
                  style={{
                    borderColor: hasSidebarDark
                      ? onAccentBorder
                      : accentText,
                    color: hasSidebarDark ? contrastOnAccent : accentText,
                    backgroundColor: hasSidebarDark
                      ? onAccentPillBg
                      : "#ffffff",
                    fontFamily: fonts.heading,
                  }}
                >
                  {initials}
                </div>
              </div>
            ) : null}

            {/* Contact in Sidebar */}
            <div>
              {renderHeading("Contact", { onDark: hasSidebarDark })}
              {renderSidebarContact(hasSidebarDark)}
            </div>

            {/* Skills in Sidebar */}
            {skills.length > 0 && (
              <div>
                {renderHeading("Skills", { onDark: hasSidebarDark })}
                {renderSkillsList({ compactColumn: true, onDark: hasSidebarDark })}
              </div>
            )}

            {/* Education in Sidebar */}
            {education.length > 0 && (
              <div>
                {renderHeading("Education", { onDark: hasSidebarDark })}
                {renderEducationList({ compact: true, onDark: hasSidebarDark })}
              </div>
            )}

            {/* Certifications & Languages in Sidebar */}
            {renderMetaExtras({ onDark: hasSidebarDark, stacked: true })}
          </aside>
        );

        const mainNode = (
          <main className={`col-span-8 px-8 py-8 ${sectionGap}`}>
            {/* Name & Title Header (contact, photo & monogram already in sidebar) */}
            {renderHeader({
              hideContact: true,
              compactName: true,
              hidePhoto: true,
              hideMonogram: true,
              inMainColumn: true,
            })}

            {summary && (
              <section>
                {renderHeading("Professional Summary")}
                <p className="text-[11px] text-slate-700 leading-[1.55] text-justify">
                  {summary}
                </p>
              </section>
            )}

            {experience.length > 0 && (
              <section>
                {renderHeading("Work Experience")}
                {renderExperienceList()}
              </section>
            )}

            {projects.length > 0 && (
              <section>
                {renderHeading("Key Projects")}
                {renderProjectsList()}
              </section>
            )}
          </main>
        );

        return (
          <div className="grid grid-cols-12 min-h-[1123px]">
            {isRight ? (
              <>
                {mainNode}
                {sidebarNode}
              </>
            ) : (
              <>
                {sidebarNode}
                {mainNode}
              </>
            )}
          </div>
        );
      }

      // 2. SIDEBAR LEFT MINIMAL (Full-width header + crisp hairline 2-column body)
      if (template.layout === "sidebar-left-minimal") {
        return (
          <div className="px-9 py-9 space-y-6">
            {renderHeader()}
            <div className="grid grid-cols-12 gap-7">
              <aside
                className="col-span-4 pr-5 border-r space-y-5"
                style={{ borderColor: accentBorder }}
              >
                {skills.length > 0 && (
                  <section>
                    {renderHeading("Skills")}
                    {renderSkillsList({ compactColumn: true })}
                  </section>
                )}
                {education.length > 0 && (
                  <section>
                    {renderHeading("Education")}
                    {renderEducationList({ compact: true })}
                  </section>
                )}
                {renderMetaExtras({ stacked: true })}
              </aside>
              <main className={`col-span-8 ${sectionGap}`}>
                {summary && (
                  <section>
                    {renderHeading("Profile")}
                    <p className="text-[11px] text-slate-700 leading-[1.55]">
                      {summary}
                    </p>
                  </section>
                )}
                {experience.length > 0 && (
                  <section>
                    {renderHeading("Experience")}
                    {renderExperienceList()}
                  </section>
                )}
                {projects.length > 0 && (
                  <section>
                    {renderHeading("Projects")}
                    {renderProjectsList()}
                  </section>
                )}
              </main>
            </div>
          </div>
        );
      }

      // 3. TOP BANNER + 2-COLUMN SPLIT BODY
      if (template.layout === "top-banner-split") {
        return (
          <div className="min-h-[1123px] flex flex-col">
            {renderHeader()}
            <div className="grid grid-cols-12 gap-7 px-9 py-7 grow">
              <aside className="col-span-4 space-y-5 pr-4 border-r border-slate-200">
                {skills.length > 0 && (
                  <section>
                    {renderHeading("Skills & Stack")}
                    {renderSkillsList({ compactColumn: true })}
                  </section>
                )}
                {education.length > 0 && (
                  <section>
                    {renderHeading("Education")}
                    {renderEducationList({ compact: true })}
                  </section>
                )}
                {renderMetaExtras({ stacked: true })}
              </aside>
              <main className={`col-span-8 ${sectionGap}`}>
                {summary && (
                  <section>
                    {renderHeading("Summary")}
                    <p className="text-[11px] text-slate-700 leading-[1.55] text-justify">
                      {summary}
                    </p>
                  </section>
                )}
                {experience.length > 0 && (
                  <section>
                    {renderHeading("Work Experience")}
                    {renderExperienceList()}
                  </section>
                )}
                {projects.length > 0 && (
                  <section>
                    {renderHeading("Featured Projects")}
                    {renderProjectsList()}
                  </section>
                )}
              </main>
            </div>
          </div>
        );
      }

      // 4. TOP BANNER + SINGLE COLUMN BODY
      if (template.layout === "top-banner-single") {
        const isEdgeBanner =
          template.headerStyle === "banner-solid" ||
          template.headerStyle === "banner-dark" ||
          template.headerStyle === "banner-gradient" ||
          template.headerStyle === "banner-angled";

        return (
          <div className="min-h-[1123px] flex flex-col">
            {isEdgeBanner ? (
              renderHeader()
            ) : (
              <div className="px-9 pt-9">{renderHeader()}</div>
            )}
            <div className={`px-9 py-7 ${sectionGap}`}>
              {summary && (
                <section>
                  {renderHeading("Professional Summary")}
                  <p className="text-[11px] text-slate-700 leading-[1.55] text-justify">
                    {summary}
                  </p>
                </section>
              )}
              {experience.length > 0 && (
                <section>
                  {renderHeading("Work Experience")}
                  {renderExperienceList()}
                </section>
              )}
              {skills.length > 0 && (
                <section>
                  {renderHeading("Skills & Expertise")}
                  {renderSkillsList()}
                </section>
              )}
              {education.length > 0 && (
                <section>
                  {renderHeading("Education")}
                  {renderEducationList()}
                </section>
              )}
              {projects.length > 0 && (
                <section>
                  {renderHeading("Key Projects")}
                  {renderProjectsList()}
                </section>
              )}
              {renderMetaExtras()}
            </div>
          </div>
        );
      }

      // 5. SPLIT HEADER + MODULAR 2-COLUMN GRID (7/5)
      if (template.layout === "split-header-grid") {
        const isEdgeBanner =
          template.headerStyle === "banner-solid" ||
          template.headerStyle === "banner-dark" ||
          template.headerStyle === "banner-gradient" ||
          template.headerStyle === "banner-angled";

        return (
          <div className="min-h-[1123px]">
            {isEdgeBanner ? (
              renderHeader()
            ) : (
              <div className="px-9 pt-9">{renderHeader()}</div>
            )}
            <div className="px-9 py-7 grid grid-cols-12 gap-7">
              <div className={`col-span-7 ${sectionGap}`}>
                {summary && (
                  <section>
                    {renderHeading("Profile")}
                    <p className="text-[11px] text-slate-700 leading-[1.55]">
                      {summary}
                    </p>
                  </section>
                )}
                {experience.length > 0 && (
                  <section>
                    {renderHeading("Work Experience")}
                    {renderExperienceList()}
                  </section>
                )}
              </div>
              <div className={`col-span-5 ${sectionGap}`}>
                {skills.length > 0 && (
                  <section>
                    {renderHeading("Core Skills")}
                    {renderSkillsList({ compactColumn: true })}
                  </section>
                )}
                {education.length > 0 && (
                  <section>
                    {renderHeading("Education")}
                    {renderEducationList({ compact: true })}
                  </section>
                )}
                {projects.length > 0 && (
                  <section>
                    {renderHeading("Projects")}
                    {renderProjectsList()}
                  </section>
                )}
                {renderMetaExtras({ stacked: true })}
              </div>
            </div>
          </div>
        );
      }

      // 6. LEFT-RAIL EDITORIAL / SWISS GRID (3-col label rail, 9-col content)
      if (template.layout === "left-rail-dates") {
        const isEdgeBanner =
          template.headerStyle === "banner-solid" ||
          template.headerStyle === "banner-dark" ||
          template.headerStyle === "banner-gradient" ||
          template.headerStyle === "banner-angled";

        let railIdx = 0;
        const renderRailRow = (label: string, content: React.ReactNode) => {
          railIdx += 1;
          const idxStr = String(railIdx).padStart(2, "0");
          return (
            <div className="grid grid-cols-12 gap-5 pt-4 border-t border-slate-200/80 first:border-t-0 first:pt-0">
              <div className="col-span-3">
                {template.sectionHeadingStyle === "numbered" && (
                  <span
                    className="block text-[10px] font-bold mb-0.5"
                    style={{ color: accentText, fontFamily: fonts.mono }}
                  >
                    {idxStr}
                  </span>
                )}
                <h2
                  className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]"
                  style={{ fontFamily: fonts.heading, color: accentText }}
                >
                  {label}
                </h2>
                {template.sectionHeadingStyle === "thick-short-bar" && (
                  <div
                    className="w-7 h-0.5 mt-1"
                    style={{ backgroundColor: accentText }}
                  />
                )}
              </div>
              <div className="col-span-9">{content}</div>
            </div>
          );
        };

        return (
          <div className="min-h-[1123px]">
            {isEdgeBanner ? (
              renderHeader()
            ) : (
              <div className="px-9 pt-9">{renderHeader()}</div>
            )}
            <div className="px-9 py-7 space-y-5">
              {summary &&
                renderRailRow(
                  "Profile",
                  <p className="text-[11px] text-slate-700 leading-[1.6] text-justify">
                    {summary}
                  </p>
                )}
              {experience.length > 0 &&
                renderRailRow("Experience", renderExperienceList())}
              {skills.length > 0 &&
                renderRailRow("Expertise", renderSkillsList())}
              {education.length > 0 &&
                renderRailRow("Education", renderEducationList())}
              {projects.length > 0 &&
                renderRailRow("Projects", renderProjectsList())}
              {((certifications && certifications.length > 0) ||
                (languages && languages.length > 0)) &&
                renderRailRow(
                  "Credentials",
                  <div className="space-y-2 text-[11px] text-slate-700">
                    {certifications.length > 0 && (
                      <p>
                        <strong className="text-slate-900">Certifications: </strong>
                        {certifications.join(" • ")}
                      </p>
                    )}
                    {languages.length > 0 && (
                      <p>
                        <strong className="text-slate-900">Languages: </strong>
                        {languages.join(" • ")}
                      </p>
                    )}
                  </div>
                )}
            </div>
          </div>
        );
      }

      // 7. DEFAULT: SINGLE-CLASSIC
      return (
        <div
          className={`${
            template.pageDecoration === "outer-border" ? "px-11 py-10" : "px-9 py-9"
          } ${sectionGap}`}
        >
          {renderHeader()}

          {summary && (
            <section>
              {renderHeading("Professional Summary")}
              <p className="text-[11px] text-slate-700 leading-[1.55] text-justify">
                {summary}
              </p>
            </section>
          )}

          {experience.length > 0 && (
            <section>
              {renderHeading("Work Experience")}
              {renderExperienceList()}
            </section>
          )}

          {skills.length > 0 && (
            <section>
              {renderHeading("Skills & Expertise")}
              {renderSkillsList()}
            </section>
          )}

          {education.length > 0 && (
            <section>
              {renderHeading("Education")}
              {renderEducationList()}
            </section>
          )}

          {projects.length > 0 && (
            <section>
              {renderHeading("Featured Projects")}
              {renderProjectsList()}
            </section>
          )}

          {renderMetaExtras()}
        </div>
      );
    };

    return (
      <div
        id={id}
        className={`relative bg-white text-slate-800 overflow-hidden ${className}`}
        style={{ fontFamily: fonts.body }}
      >
        {renderPageDecorations()}
        {renderBodyByLayout()}
      </div>
    );
  }
);

ResumeTemplateRenderer.displayName = "ResumeTemplateRenderer";
