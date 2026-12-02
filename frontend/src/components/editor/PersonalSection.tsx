import React, { useRef } from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { User, Mail, Phone, MapPin, Globe, Link2, Briefcase, Camera, Image } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const PersonalSection = () => {
  const { resumeData, updateContact } = useResumeStore();
  const contact = resumeData.contact;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawBase64 = event.target?.result as string;
      const img = new window.Image();
      img.onload = () => {
        // Downscale to max 400x400 for a crisp, lightweight resume photo (~40KB instead of 5-20MB)
        const maxDim = 400;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const optimized = canvas.toDataURL("image/jpeg", 0.85);
          updateContact("photoUrl", optimized);
          updateContact("showPhoto", true);
        } else {
          updateContact("photoUrl", rawBase64);
          updateContact("showPhoto", true);
        }
      };
      img.src = rawBase64;
    };
    reader.readAsDataURL(file);
  };

  return (
    <Card className="bg-white rounded-xl p-5 border-slate-200/80 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2 text-slate-800">
          <User className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="text-base font-semibold">Personal &amp; Contact Info</h2>
            <p className="text-[11px] text-slate-500">Provide clear contact channels for recruiters to reach you directly.</p>
          </div>
        </div>

        {/* Show Photo Toggle */}
        <label className="flex items-center space-x-2 text-xs font-semibold text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(contact.showPhoto)}
            onChange={(e) => updateContact("showPhoto", e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
          />
          <span>Show Photo on Resume</span>
        </label>
      </div>

      {/* Optional Photo Upload Banner */}
      {contact.showPhoto && (
        <div className="flex items-center gap-4 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
          <div className="relative">
            {contact.photoUrl ? (
              <img
                src={contact.photoUrl}
                alt="Profile Avatar"
                className="w-14 h-14 rounded-full object-cover border-2 border-blue-500 shadow-xs"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 p-1 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-xs cursor-pointer"
              title="Upload photo"
            >
              <Camera className="w-3 h-3" />
            </button>
          </div>

          <div className="grow space-y-1">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1">
              <Image className="w-3.5 h-3.5 text-blue-600" /> Professional Headshot
            </span>
            <p className="text-2xs text-slate-500">
              Upload square PNG or JPG, or leave unchecked for traditional non-photo ATS layout.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="bg-white border-slate-200 hover:bg-slate-50 text-xs font-semibold rounded-lg text-slate-700 cursor-pointer"
          >
            Upload Image
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Full Name */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="e.g. Oliver Bennett"
              value={contact.fullName}
              onChange={(e) => updateContact("fullName", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Target Job Title */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Target Job Title</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="e.g. Senior Frontend Developer"
              value={contact.jobTitle}
              onChange={(e) => updateContact("jobTitle", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Email Address</label>
          <div className="relative">
            <Input
              type="email"
              placeholder="e.g. name@example.com"
              value={contact.email}
              onChange={(e) => updateContact("email", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number</label>
          <div className="relative">
            <Input
              type="tel"
              placeholder="e.g. +44 20 7946 0958"
              value={contact.phone}
              onChange={(e) => updateContact("phone", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* City & Country */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="e.g. London"
              value={contact.city}
              onChange={(e) => updateContact("city", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Country</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="e.g. Bangladesh"
              value={contact.country}
              onChange={(e) => updateContact("country", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        {/* Links */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">LinkedIn Profile</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="linkedin.com/in/username"
              value={contact.linkedin || ""}
              onChange={(e) => updateContact("linkedin", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">GitHub / Portfolio</label>
          <div className="relative">
            <Input
              type="text"
              placeholder="github.com/username or site.com"
              value={contact.github || contact.website || ""}
              onChange={(e) => updateContact("github", e.target.value)}
              className="w-full pl-9 pr-3 h-9 text-sm bg-slate-50 border-slate-200 focus-visible:ring-blue-500 focus-visible:bg-white"
            />
            <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          </div>
        </div>
      </div>
    </Card>
  );
};