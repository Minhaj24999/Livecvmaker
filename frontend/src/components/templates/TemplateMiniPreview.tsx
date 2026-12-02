import React, { useEffect, useRef, useState } from "react";
import type { TemplateConfig } from "../../data/templates";
import type { ResumeData } from "../../types/resume";
import { ResumeTemplateRenderer } from "../preview/ResumeTemplateRenderer";

interface TemplateMiniPreviewProps {
  template: TemplateConfig;
  data: ResumeData;
  accentColor: string;
  className?: string;
  eager?: boolean;
}

const A4_WIDTH = 794;

export const TemplateMiniPreview: React.FC<TemplateMiniPreviewProps> = React.memo(
  ({ template, data, accentColor, className = "", eager = false }) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [scale, setScale] = useState(0.32);
    const [isVisible, setIsVisible] = useState(eager);

    useEffect(() => {
      const node = containerRef.current;
      if (!node) return;

      const updateScale = () => {
        const width = node.clientWidth;
        if (width > 0) {
          setScale(width / A4_WIDTH);
        }
      };

      updateScale();

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(updateScale);
        ro.observe(node);
      }

      return () => {
        ro?.disconnect();
      };
    }, []);

    useEffect(() => {
      if (eager || isVisible) return;
      const node = containerRef.current;
      if (!node || typeof IntersectionObserver === "undefined") {
        setIsVisible(true);
        return;
      }

      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setIsVisible(true);
            io.disconnect();
          }
        },
        { rootMargin: "320px" }
      );
      io.observe(node);
      return () => io.disconnect();
    }, [eager, isVisible]);

    return (
      <div
        ref={containerRef}
        className={`relative w-full aspect-[210/297] bg-white overflow-hidden select-none pointer-events-none ${className}`}
      >
        {isVisible ? (
          <div
            style={{
              width: `${A4_WIDTH}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            <ResumeTemplateRenderer
              template={template}
              data={data}
              accentColor={accentColor}
              className="w-[794px] min-h-[1123px]"
            />
          </div>
        ) : (
          <div className="w-full h-full bg-slate-100 animate-pulse flex flex-col p-4 gap-2">
            <div
              className="h-7 w-2/3 rounded-sm opacity-30"
              style={{ backgroundColor: accentColor }}
            />
            <div className="h-3 w-1/2 bg-slate-200 rounded-xs" />
            <div className="h-px w-full bg-slate-200 my-1" />
            <div className="h-2.5 w-full bg-slate-200 rounded-xs" />
            <div className="h-2.5 w-5/6 bg-slate-200 rounded-xs" />
            <div className="h-2.5 w-4/5 bg-slate-200 rounded-xs" />
          </div>
        )}
      </div>
    );
  }
);

TemplateMiniPreview.displayName = "TemplateMiniPreview";
