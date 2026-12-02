import React, { useState, useEffect } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { submitWebsiteReview } from "../../services/api";
import { Star, CheckCircle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const FEEDBACK_TAGS = [
  "ATS Formatting",
  "Export Speed",
  "Template Quality",
  "Ease of Editing",
  "Completely Free",
  "Clean Layouts"
];

const RATING_LABELS: Record<number, string> = {
  5: "Excellent",
  4: "Good",
  3: "Average",
  2: "Needs Improvement",
  1: "Poor"
};

export const PostExportReviewModal: React.FC = () => {
  const { isReviewModalOpen, closeReviewModal, resumeData } = useResumeStore();

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string>("");
  const [reviewerName, setReviewerName] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  useEffect(() => {
    if (isReviewModalOpen) {
      setIsSubmitted(false);
      setRating(5);
      setSelectedTags([]);
      setFeedback("");
      const author = resumeData.contact.fullName?.trim();
      setReviewerName(author || "");
    }
  }, [isReviewModalOpen, resumeData.contact.fullName]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitWebsiteReview({
        reviewer_name: reviewerName.trim() || "Anonymous",
        rating,
        feedback: feedback.trim(),
        tags: selectedTags.join(", ")
      });
      setIsSubmitted(true);
    } catch {
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentDisplayRating = hoverRating || rating;

  return (
    <Dialog open={isReviewModalOpen} onOpenChange={(open) => { if (!open) closeReviewModal(); }}>
      <DialogContent className="sm:max-w-md bg-white border border-slate-200 text-slate-800 p-6 rounded-2xl shadow-xl">
        <DialogHeader className="text-left space-y-1">
          <DialogTitle className="text-lg font-bold text-slate-900 tracking-tight">
            How was your experience?
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 leading-normal">
            Your resume is ready. A quick note on your experience helps us continue improving the builder.
          </DialogDescription>
        </DialogHeader>

        {isSubmitted ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <h4 className="text-base font-semibold text-slate-900">
              Thank you for your feedback
            </h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              Your response has been recorded. Best of luck with your job search and applications.
            </p>
            <div className="pt-2">
              <Button
                type="button"
                onClick={closeReviewModal}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer"
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Star Rating */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Overall rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRating(star)}
                    className="p-1 rounded-sm text-slate-300 hover:scale-105 transition cursor-pointer focus:outline-hidden"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        star <= currentDisplayRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-200"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-semibold text-slate-700">
                  {RATING_LABELS[currentDisplayRating]}
                </span>
              </div>
            </div>

            {/* What worked well */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                What worked well for you?
              </label>
              <div className="flex flex-wrap gap-1.5">
                {FEEDBACK_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <Badge
                      key={tag}
                      variant={isSelected ? "default" : "outline"}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1 text-xs font-normal transition cursor-pointer select-none rounded-md ${
                        isSelected
                          ? "bg-slate-900 text-white hover:bg-slate-800 border-slate-900"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      {tag}
                    </Badge>
                  );
                })}
              </div>
            </div>

            {/* Feedback Textarea */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Suggestions or comments (optional)
              </label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share anything that worked well or could be improved..."
                rows={3}
                className="w-full text-xs bg-slate-50 border-slate-200 focus-visible:ring-slate-900 text-slate-800 placeholder:text-slate-400 resize-none"
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Your name (optional)
              </label>
              <Input
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. John Doe or leave blank"
                className="w-full text-xs bg-slate-50 border-slate-200 focus-visible:ring-slate-900 text-slate-800 placeholder:text-slate-400"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={closeReviewModal}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Skip
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white text-xs font-medium gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Submit feedback</span>
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PostExportReviewModal;