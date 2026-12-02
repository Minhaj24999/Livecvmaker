import React from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { getTemplateById } from "../../data/templates";
import { ResumeTemplateRenderer } from "./ResumeTemplateRenderer";

export const ResumePreview: React.FC = () => {
  const { resumeData, customization } = useResumeStore();
  const activeTemplate = getTemplateById(customization.templateId);

  return (
    <div className="w-full flex justify-center py-4">
      <ResumeTemplateRenderer
        id="resume-canvas"
        template={activeTemplate}
        data={resumeData}
        accentColor={customization.accentColor}
        spacing={customization.spacing}
        className="print-area w-full max-w-[794px] min-h-[1123px] shadow-2xl rounded-sm transition-all select-none cursor-default"
      />
    </div>
  );
};
