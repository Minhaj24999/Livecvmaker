import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { Wrench, Plus, X, Sparkles } from "lucide-react";
import { fetchRoleSuggestions } from "../../services/api";

export const SkillsSection = () => {
  const { resumeData, addSkill, removeSkill } = useResumeStore();
  const [customSkill, setCustomSkill] = useState("");
  const [suggestedSkills, setSuggestedSkills] = useState<string[]>([]);

  useEffect(() => {
    async function loadRoleSkills() {
      const data = await fetchRoleSuggestions(resumeData.contact.jobTitle || "Software Engineer");
      if (data && data.skills) {
        setSuggestedSkills(data.skills);
      }
    }
    loadRoleSkills();
  }, [resumeData.contact.jobTitle]);

  const handleAddCustom = (e: FormEvent) => {
    e.preventDefault();
    if (customSkill.trim()) {
      addSkill(customSkill.trim(), "Advanced");
      setCustomSkill("");
    }
  };

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2 text-slate-800">
          <Wrench className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-semibold">Skills & Competencies</h2>
        </div>
        <span className="text-xs font-medium text-slate-500">
          {resumeData.skills.length} skills added (Target: 6–12)
        </span>
      </div>

      <form onSubmit={handleAddCustom} className="flex gap-2">
        <input
          type="text"
          placeholder="Type a skill (e.g. Next.js, Docker, Agile)..."
          value={customSkill}
          onChange={(e) => setCustomSkill(e.target.value)}
          className="grow px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
        />
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition flex items-center gap-1"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
          Your Selected Skills
        </label>
        <div className="flex flex-wrap gap-2">
          {resumeData.skills.map((skill) => (
            <span
              key={skill.id}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium rounded-full transition group"
            >
              <span>{skill.name}</span>
              <button
                type="button"
                onClick={() => removeSkill(skill.id)}
                className="text-slate-400 hover:text-red-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {suggestedSkills.length > 0 && (
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommended for "{resumeData.contact.jobTitle || "Developer"}":</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {suggestedSkills.map((sug, idx) => {
              const alreadyAdded = resumeData.skills.some(
                (s) => s.name.toLowerCase() === sug.toLowerCase()
              );
              if (alreadyAdded) return null;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => addSkill(sug, "Advanced")}
                  className="px-2.5 py-1 text-2xs font-medium bg-indigo-50/70 text-indigo-700 border border-indigo-100 rounded-md hover:bg-indigo-100 hover:border-indigo-300 transition flex items-center gap-1"
                >
                  <Plus className="w-2.5 h-2.5" /> {sug}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
