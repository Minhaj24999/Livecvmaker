import { useResumeStore } from "../../store/useResumeStore";
import { FolderGit2, Plus, Trash2 } from "lucide-react";

export const ProjectsSection = () => {
  const { resumeData, addProject, updateProject, removeProject } = useResumeStore();

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2 text-slate-800">
          <FolderGit2 className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-semibold">Key Projects</h2>
        </div>
        <button
          type="button"
          onClick={addProject}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Project</span>
        </button>
      </div>

      {resumeData.projects.length === 0 ? (
        <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-lg">
          <p className="text-sm text-slate-500">No projects added yet.</p>
          <button
            onClick={addProject}
            className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
          >
            + Add project
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {resumeData.projects.map((proj, index) => (
            <div
              key={proj.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3 relative"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Project #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeProject(proj.id)}
                  className="text-slate-400 hover:text-red-500 p-1 transition"
                  title="Remove project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Project Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. E-Commerce Platform"
                    value={proj.title}
                    onChange={(e) => updateProject(proj.id, { title: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Demo / GitHub URL
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. github.com/user/project"
                    value={proj.link || ""}
                    onChange={(e) => updateProject(proj.id, { link: e.target.value })}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Project Description & Key Tech Stack
                </label>
                <textarea
                  rows={2}
                  placeholder="Architected with React, Node.js and MongoDB..."
                  value={proj.description}
                  onChange={(e) => updateProject(proj.id, { description: e.target.value })}
                  className="w-full p-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition leading-relaxed"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
