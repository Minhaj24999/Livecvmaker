import React, { useEffect, useState } from "react";
import { useAuthStore } from "../../store/useAuthStore";
import { useResumeStore } from "../../store/useResumeStore";
import { getTemplateById } from "../../data/templates";
import { TemplateMiniPreview } from "../templates/TemplateMiniPreview";
import { exportResumeFile } from "../../services/api";
import type { ExportFormat } from "../../services/api";
import type { SavedResume } from "../../types/auth";
import {
  Plus,
  Edit3,
  Copy,
  Trash2,
  Download,
  FileText,
  ArrowRight,
  Loader2,
  Calendar
} from "lucide-react";

export const MyResumesDashboard: React.FC = () => {
  const {
    user,
    savedResumes,
    fetchSavedResumes,
    deleteResume,
    duplicateResume,
    setActiveCloudResumeId,
    openAuthModal
  } = useAuthStore();

  const {
    setResumeData,
    setTemplate,
    setCurrentView,
    loadSampleData,
    openReviewModal
  } = useResumeStore();

  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchSavedResumes();
  }, [user]);

  const handleEditResume = (saved: SavedResume) => {
    setResumeData(saved.data);
    setTemplate(saved.template_id, saved.accent_color);
    setActiveCloudResumeId(saved.id);
    setCurrentView("builder");
  };

  const handleCreateNewResume = () => {
    loadSampleData();
    setActiveCloudResumeId(null);
    setCurrentView("builder");
  };

  const handleDuplicate = async (saved: SavedResume) => {
    setDuplicatingId(saved.id);
    try {
      await duplicateResume(saved.id);
    } finally {
      setDuplicatingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this resume from your account?")) {
      setDeletingId(id);
      try {
        await deleteResume(id);
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleQuickDownload = async (saved: SavedResume, format: ExportFormat = "pdf") => {
    setDownloadingId(saved.id);
    try {
      await exportResumeFile(
        format,
        saved.data,
        {
          templateId: saved.template_id,
          accentColor: saved.accent_color,
          fontFamily: saved.font_family,
          fontSize: "base",
          spacing: "normal"
        },
        "A4",
        saved.title
      );
      setTimeout(() => {
        openReviewModal();
      }, 900);
    } catch (err: any) {
      alert(err?.message || "Failed to download resume.");
    } finally {
      setDownloadingId(null);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch {
      return "Recently";
    }
  };

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4 bg-slate-50 font-sans">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Sign In to View Saved CVs</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Log in with your Google, Facebook, or Email account to access and update all your saved resumes in one place.
            </p>
          </div>
          <button
            onClick={() => openAuthModal("login")}
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-500/25 transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Sign In / Create Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24">
      {/* Top Banner */}
      <div className="bg-white border-b border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
                My Cloud Profile
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">{user.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Welcome back, {user.name}</span>
            </h1>
            <p className="text-xs text-slate-500">
              Manage, update, duplicate, and download all your interview-ready CVs.
            </p>
          </div>

          <button
            onClick={handleCreateNewResume}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Resume</span>
          </button>
        </div>
      </div>

      {/* Main Resumes Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-800">Your Resumes</h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-xs font-extrabold">
              {savedResumes.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 hidden sm:block">
            Auto-synced to your cloud account
          </p>
        </div>

        {savedResumes.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <FileText className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">No Resumes Saved Yet</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Start building your first resume or import an existing file. It will be automatically saved to your profile!
              </p>
            </div>
            <button
              onClick={handleCreateNewResume}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Start My First Resume</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedResumes.map((saved) => {
              const tmpl = getTemplateById(saved.template_id);
              return (
                <div
                  key={saved.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition group flex flex-col justify-between"
                >
                  {/* Mini Preview Header */}
                  <div
                    onClick={() => handleEditResume(saved)}
                    className="bg-slate-100 p-4 border-b border-slate-200/80 cursor-pointer relative"
                  >
                    <div className="rounded-md overflow-hidden shadow-md border border-slate-200/90 pointer-events-none">
                      <TemplateMiniPreview
                        template={tmpl}
                        data={saved.data}
                        accentColor={saved.accent_color}
                      />
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/30 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <span className="px-4 py-2 rounded-xl bg-white text-slate-900 text-xs font-bold shadow-lg flex items-center gap-1.5 transform scale-95 group-hover:scale-100 transition">
                        <Edit3 className="w-4 h-4 text-blue-600" />
                        <span>Open &amp; Edit</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Info & Actions */}
                  <div className="p-5 space-y-4 grow flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {tmpl.name}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <Calendar className="w-3 h-3" />
                          <span>{formatDate(saved.updated_at)}</span>
                        </div>
                      </div>

                      <h3
                        onClick={() => handleEditResume(saved)}
                        className="text-base font-bold text-slate-900 hover:text-blue-600 transition cursor-pointer line-clamp-1"
                      >
                        {saved.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-1">
                        {saved.data.contact.jobTitle || "Job Title"} • {saved.data.contact.city || "Location"}
                      </p>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleEditResume(saved)}
                          className="w-full py-2 px-3 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        <button
                          onClick={() => handleQuickDownload(saved, "pdf")}
                          disabled={downloadingId === saved.id}
                          className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {downloadingId === saved.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>Download</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                        <button
                          onClick={() => handleDuplicate(saved)}
                          disabled={duplicatingId === saved.id}
                          className="hover:text-blue-600 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Duplicate this resume"
                        >
                          {duplicatingId === saved.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>Duplicate</span>
                        </button>

                        <button
                          onClick={() => handleDelete(saved.id)}
                          disabled={deletingId === saved.id}
                          className="hover:text-red-600 transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          title="Delete resume"
                        >
                          {deletingId === saved.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
