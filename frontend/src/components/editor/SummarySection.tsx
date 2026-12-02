import React, { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { AlignLeft, Sparkles, Check } from "lucide-react";
import { generateSummariesWithAI } from "../../services/api";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const SummarySection: React.FC = () => {
  const { resumeData, updateSummary } = useResumeStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const skillsList = resumeData.skills.map((s) => s.name);
    const res = await generateSummariesWithAI(resumeData.contact.jobTitle, skillsList);
    if (res && res.summaries) {
      setSuggestions(res.summaries);
    }
    setIsGenerating(false);
  };

  const handleApplySuggestion = (text: string) => {
    updateSummary(text);
    setSuggestions([]);
  };

  return (
    <Card className="p-5 border-slate-200/80 shadow-xs space-y-4 bg-white">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2 text-slate-800">
          <AlignLeft className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-semibold">Professional Summary</h2>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>{isGenerating ? "Generating..." : "Generate with AI"}</span>
        </Button>
      </div>

      <div>
        <Textarea
          rows={4}
          placeholder="Briefly describe your background, key technical strengths, and quantifiable career milestones..."
          value={resumeData.summary}
          onChange={(e) => updateSummary(e.target.value)}
          className="w-full p-3 text-sm bg-slate-50 border-slate-200 rounded-lg focus-visible:ring-blue-500 focus:bg-white transition leading-relaxed min-h-[100px]"
        />
        <div className="flex justify-between items-center mt-1.5 text-xs text-slate-400">
          <span>Target: 30–70 words for optimal ATS scoring</span>
          <span>{resumeData.summary.split(/\s+/).filter(Boolean).length} words</span>
        </div>
      </div>

      {/* AI Suggested Variations */}
      {suggestions.length > 0 && (
        <div className="mt-3 p-3 bg-indigo-50/70 border border-indigo-100 rounded-lg space-y-2">
          <p className="text-xs font-semibold text-indigo-900 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Select a generated summary:
          </p>
          <div className="space-y-2">
            {suggestions.map((sug, idx) => (
              <div
                key={idx}
                className="p-2.5 bg-white rounded-md border border-indigo-100 text-xs text-slate-700 hover:border-indigo-400 cursor-pointer transition flex items-start justify-between gap-2"
                onClick={() => handleApplySuggestion(sug)}
              >
                <p className="leading-relaxed">{sug}</p>
                <button className="shrink-0 p-1 bg-indigo-50 text-indigo-600 rounded hover:bg-indigo-100 cursor-pointer">
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};