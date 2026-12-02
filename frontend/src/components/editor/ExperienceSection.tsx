import { useState } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { Briefcase, Plus, Trash2, BookOpen, TrendingUp } from "lucide-react";
import { fetchRoleSuggestions, enhanceBulletWithAI } from "../../services/api";

export const ExperienceSection = () => {
  const { resumeData, addExperience, updateExperience, removeExperience } = useResumeStore();
  const [activeExpId, setActiveExpId] = useState<string | null>(null);
  const [prewrittenBullets, setPrewrittenBullets] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [enhancingId, setEnhancingId] = useState<string | null>(null);

  const handleOpenSuggestions = async (expId: string, position: string) => {
    setActiveExpId(expId);
    setLoadingSuggestions(true);
    const roleQuery = position || resumeData.contact.jobTitle || "Software Engineer";
    const data = await fetchRoleSuggestions(roleQuery);
    if (data && data.bullets) {
      setPrewrittenBullets(data.bullets);
    }
    setLoadingSuggestions(false);
  };

  const handleAddBullet = (expId: string, bulletText: string) => {
    const exp = resumeData.experience.find((e) => e.id === expId);
    if (!exp) return;
    const current = exp.description.trim();
    const updated = current ? `${current}\n• ${bulletText}` : `• ${bulletText}`;
    updateExperience(expId, { description: updated });
  };

  const handleEnhanceWithAI = async (expId: string, action: "elevate" | "metrics" | "simplify") => {
    const exp = resumeData.experience.find((e) => e.id === expId);
    if (!exp || !exp.description.trim()) return;

    setEnhancingId(expId);
    const lines = exp.description.split("\n");
    const lastLine = lines[lines.length - 1].replace(/^[•\-\*]\s*/, "");

    const res = await enhanceBulletWithAI(lastLine, action);
    if (res && res.enhanced) {
      lines[lines.length - 1] = `• ${res.enhanced}`;
      updateExperience(expId, { description: lines.join("\n") });
    }
    setEnhancingId(null);
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2 text-slate-800">
          <Briefcase className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-semibold">Work Experience</h2>
        </div>
        <button
          type="button"
          onClick={addExperience}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Position</span>
        </button>
      </div>

      {resumeData.experience.length === 0 ? (
        <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-lg">
          <p className="text-sm text-slate-500">No work experience added yet.</p>
          <button
            onClick={addExperience}
            className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
          >
            + Add your first job
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {resumeData.experience.map((exp, index) => (
            <div
              key={exp.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 relative group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Role #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeExperience(exp.id)}
                  className="text-slate-400 hover:text-red-500 p-1 transition"
                  title="Remove this role"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Job Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Frontend Developer"
                    value={exp.position}
                    onChange={(e) => updateExperience(exp.id, { position: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Company</label>
                  <input
                    type="text"
                    placeholder="e.g. Google / Microsoft"
                    value={exp.company}
                    onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Start Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Jan 2022"
                    value={exp.startDate}
                    onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">End Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Present or Dec 2023"
                    value={exp.endDate}
                    onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-600">
                    Responsibilities & Achievements (Bullet Points)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenSuggestions(exp.id, exp.position)}
                      className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 transition"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Expert Bullets</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEnhanceWithAI(exp.id, "metrics")}
                      disabled={enhancingId === exp.id}
                      className="flex items-center gap-1 text-xs text-purple-600 hover:text-purple-800 font-medium px-2 py-0.5 rounded bg-purple-50 hover:bg-purple-100 transition"
                    >
                      <TrendingUp className="w-3 h-3" />
                      <span>{enhancingId === exp.id ? "Enhancing..." : "Add Metrics"}</span>
                    </button>
                  </div>
                </div>

                <textarea
                  rows={4}
                  placeholder="• Spearheaded development of...&#10;• Increased system throughput by 35%...&#10;• Mentored 4 junior software engineers..."
                  value={exp.description}
                  onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                  className="w-full p-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition font-mono leading-relaxed"
                />
              </div>

              {/* Drawer for Pre-written Bullets */}
              {activeExpId === exp.id && (
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-blue-900 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" /> Curated Action Bullets for "{exp.position || "Developer"}":
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveExpId(null)}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      Close
                    </button>
                  </div>
                  {loadingSuggestions ? (
                    <p className="text-xs text-slate-500 py-2">Loading suggestions from backend...</p>
                  ) : (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {prewrittenBullets.map((bullet, bIdx) => (
                        <div
                          key={bIdx}
                          onClick={() => handleAddBullet(exp.id, bullet)}
                          className="p-2 bg-white rounded border border-blue-100 hover:border-blue-300 text-xs text-slate-700 cursor-pointer flex items-start justify-between gap-2 transition hover:bg-blue-50/30"
                        >
                          <p className="leading-snug">"{bullet}"</p>
                          <button className="shrink-0 p-1 bg-blue-600 text-white rounded text-2xs hover:bg-blue-700">
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
