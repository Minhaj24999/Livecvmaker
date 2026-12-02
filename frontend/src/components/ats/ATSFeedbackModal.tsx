import React, { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { ShieldCheck, CheckCircle2, AlertTriangle, Search, Sparkles } from "lucide-react";
import { checkResumeATS } from "../../services/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

interface ATSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ATSFeedbackModal: React.FC<ATSModalProps> = ({ isOpen, onClose }) => {
  const { atsResult, resumeData, setATSResult } = useResumeStore();
  const [jobDescription, setJobDescription] = useState("");
  const [isReevaluating, setIsReevaluating] = useState(false);

  const score = atsResult?.score ?? 70;
  const status = atsResult?.status ?? "Good";

  const getScoreBadgeVariant = (val: number): "default" | "secondary" | "destructive" | "outline" => {
    if (val >= 80) return "outline";
    if (val >= 55) return "secondary";
    return "destructive";
  };

  const handleMatchJob = async () => {
    setIsReevaluating(true);
    const result = await checkResumeATS(resumeData, jobDescription);
    if (result) {
      setATSResult(result);
    }
    setIsReevaluating(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-w-2xl bg-white border border-slate-200 text-slate-800 p-0 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center gap-2.5 space-y-0 text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <DialogTitle className="text-base font-bold text-slate-900">
              ATS Compliance &amp; Score Audit
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Applicant Tracking System scan &amp; keyword density
            </DialogDescription>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Score Overview Banner */}
          <div className="flex items-center justify-between p-5 rounded-xl border border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50/30">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Overall ATS Score</span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className="text-4xl font-extrabold text-slate-900">{score}</span>
                <span className="text-sm text-slate-400 font-semibold">/ 100</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {score >= 80 ? "High pass probability across Workday, Taleo, and Greenhouse." : "Recommended fixes needed to pass automated screening."}
              </p>
            </div>
            <Badge
              variant={getScoreBadgeVariant(score)}
              className={`px-4 py-2 rounded-xl text-sm font-bold ${
                score >= 80
                  ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                  : score >= 55
                  ? "text-amber-700 bg-amber-50 border-amber-200"
                  : "text-red-700 bg-red-50 border-red-200"
              }`}
            >
              {status}
            </Badge>
          </div>

          {/* Target Job Matcher (Modern Competitive Feature) */}
          <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/40 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-blue-600" />
                <span>Match Against a Specific Job Posting (Keywords Check):</span>
              </label>
            </div>
            <Textarea
              rows={2}
              placeholder="Paste job description or requirements text here to check missing keywords..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="w-full text-xs bg-white border border-blue-200 rounded-lg focus-visible:ring-blue-500 text-slate-800"
            />
            <Button
              onClick={handleMatchJob}
              disabled={isReevaluating || !jobDescription.trim()}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isReevaluating ? "Matching..." : "Analyze Match"}</span>
            </Button>
          </div>

          {/* Strengths */}
          {atsResult?.strengths && atsResult.strengths.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5 mb-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Strengths Detected:
              </h4>
              <ul className="space-y-1.5">
                {atsResult.strengths.map((st, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start gap-2 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
                    <span className="text-emerald-600 font-bold">✓</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improvements Checklist */}
          {atsResult?.improvements && atsResult.improvements.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5 mb-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Recommended Improvements:
              </h4>
              <ul className="space-y-1.5">
                {atsResult.improvements.map((imp, i) => (
                  <li key={i} className="text-xs text-slate-700 flex items-start gap-2 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <Button
            onClick={onClose}
            size="sm"
            className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            Got it, continue editing
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};