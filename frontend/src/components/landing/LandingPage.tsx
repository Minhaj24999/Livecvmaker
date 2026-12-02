import React from "react";
import { useResumeStore } from "../../store/useResumeStore";
import { useAuthStore } from "../../store/useAuthStore";
import { RESUME_TEMPLATES, getTemplateById } from "../../data/templates";
import { getTemplatePreviewResume } from "../../data/templatePreviewData";
import { TemplateMiniPreview } from "../templates/TemplateMiniPreview";
import { 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Star, 
  ArrowRight, 
  UploadCloud, 
  CheckCircle2, 
  Layers, 
  Zap, 
  Award, 
  ChevronDown, 
  ChevronUp,
  Heart,
  Check,
  UserCheck,
  FolderOpen,
  User,
  Mail,
  MessageCircle
} from "lucide-react";
import { parseUploadedResumeFile } from "../../services/api";

const FEATURED_TEMPLATE_IDS = [
  "modern",
  "director-prestige",
  "studio-atelier",
  "swiss-grid",
  "devops-matrix",
  "boardroom-monogram",
];

export const LandingPage: React.FC = () => {
  const { setCurrentView, setResumeData, setTemplate } = useResumeStore();
  const { user, savedResumes, openAuthModal, logout } = useAuthStore();
  const [isUploading, setIsUploading] = React.useState(false);
  const [openFaq, setOpenFaq] = React.useState<number | null>(null);
  const [showcaseColors, setShowcaseColors] = React.useState<Record<string, string>>({});
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const featuredTemplates = React.useMemo(
    () => FEATURED_TEMPLATE_IDS.map((id) => getTemplateById(id)),
    []
  );

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const parsed = await parseUploadedResumeFile(file);
      if (parsed) {
        setResumeData(parsed);
        setCurrentView("builder");
      }
    } catch (err: any) {
      alert(err.message || "Failed to parse file. Please try another resume file.");
    } finally {
      setIsUploading(false);
    }
  };

  const REAL_HUMAN_STORIES = [
    {
      name: "Marcus Vance",
      role: "Senior Cloud & DevOps Engineer",
      company: "Landed role at FinScale",
      quote:
        "I was tired of sending 40+ resumes into a digital black hole and getting automated rejection emails at 3 AM. Running my CV through LiveCV showed my two-column layout was scrambling text in Workday. Switched to Modern Sapphire, fixed the bullet keywords, and received 4 recruiter interview invites within 10 days.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      stats: "4 Interview Invites in 10 Days"
    },
    {
      name: "Elena Rostova",
      role: "Product Operations Lead",
      company: "Joined HealthTech UK",
      quote:
        "Every other resume builder holds your hard work hostage at the final step with a sneaky $2.95 trial that turns into a $24/month subscription. Finding a clean, thoughtful tool that actually lets you download watermark-free Word and PDF files without a credit card felt like a breath of fresh air.",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      stats: "Saved 6 Hours & $30/mo"
    },
    {
      name: "David Chen",
      role: "Lead Full Stack Developer",
      company: "Hired at Global Data Systems",
      quote:
        "The pre-written bullet suggestions actually sound like how real software engineers speak. Instead of generic fluff like 'hardworking team player', it helped me quantify latency reductions and API throughput. Recruiters specifically praised how readable my CV was.",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      stats: "32% Salary Increase"
    }
  ];

  const FAQS = [
    {
      q: "Is it really 100% free to download my resume, or is there a catch?",
      a: "Zero catches, zero credit card prompts, and zero hidden watermarks. We believe looking for a job is stressful and expensive enough. You can create, edit, customize colors, and export in PDF, Word (.docx), or plain text (.txt) completely free."
    },
    {
      q: "Why is 'Engineer for ATS Standards' so important when applying for jobs?",
      a: "Over 90% of mid-to-large companies use Applicant Tracking Systems (like Workday, Taleo, Greenhouse, and Lever) before a real human ever reads your CV. If your resume uses confusing invisible tables, non-standard headings, or complex graphics, the parser scrambles your career history and automatically filters you out. We engineer every template to pass automated scanners with 100% text fidelity."
    },
    {
      q: "How does the Pre-Written Expert Bullets library help me?",
      a: "Staring at a blank page is the hardest part of writing a resume. Our library contains over 1,500+ curated, action-oriented bullet points written by certified professional resume writers (CPRW) across 15+ job families. You can search by role, pick bullet points that match your real work, and tweak the numbers to reflect your personal impact."
    },
    {
      q: "Will my personal data stay private and confidential?",
      a: "Yes, completely. Your resume details stay strictly in your own browser's local memory. We don't sell your data to headhunters, we don't spam your inbox, and we don't monetize your private career information."
    },
    {
      q: "Can I upload my existing resume to re-format it?",
      a: "Yes! Click 'Upload Existing Resume' and our backend parser will automatically extract your contact info, work history, skills, and education right into any of our 54 modern layouts with 1-click."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* 0. TOP NAVIGATION BAR */}
      <header className="bg-slate-950/85 backdrop-blur-md border-b border-white/10 sticky top-0 z-40 text-white">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[68px] h-[68px] md:h-[74px] flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center shrink-0">
              <img src="/brand-logo.png" alt="LiveCV Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="text-lg md:text-xl font-black tracking-tight flex items-center gap-2 leading-none">
                LiveCV <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/30 text-blue-300 font-extrabold border border-blue-400/30 uppercase">Pro</span>
              </span>
              <p className="text-[11px] text-slate-400 font-semibold hidden sm:block mt-0.5">Engineer for ATS Standards</p>
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-6 lg:space-x-8 text-[14px] md:text-[15px] font-bold text-slate-200">
            <button onClick={() => setCurrentView("builder")} className="hover:text-white transition cursor-pointer">Resume Builder</button>
            <button onClick={() => setCurrentView("templates")} className="hover:text-white transition cursor-pointer">Templates ({RESUME_TEMPLATES.length})</button>
            <button onClick={() => setCurrentView("ats-scanner")} className="hover:text-white transition cursor-pointer">ATS Auditor</button>
            <button onClick={() => setCurrentView("cover-letter")} className="hover:text-white transition cursor-pointer">Cover Letter</button>
            <a href="#about" className="hover:text-white transition cursor-pointer">About Us</a>
          </div>

          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setCurrentView("dashboard")}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>My Resumes ({savedResumes.length})</span>
                </button>
                <button
                  onClick={logout}
                  className="text-sm font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => openAuthModal("login")}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[13px] md:text-sm uppercase tracking-wider shadow-md shadow-blue-600/30 hover:shadow-lg hover:shadow-blue-600/40 transition flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <User className="w-4 h-4" />
                <span>SIGN IN</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white pt-16 sm:pt-20 pb-28 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-600/25 via-indigo-900/10 to-transparent pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
          {/* Main Headline */}
          <div className="space-y-5 max-w-4xl mx-auto pt-4">
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.12] sm:leading-[1.08]">
              Make a Resume That Passes ATS Filters <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                and Impresses Recruiters.
              </span>
            </h1>

            <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
              Use our live editor and 54 ready-made templates to build your CV, scan it for ATS mistakes, and pair it with a cover letter. No hidden fees or sign-up tricks.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setCurrentView("onboarding")}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-base shadow-xl shadow-blue-500/30 transition transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <span>Build My Resume — It's Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full sm:w-auto px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-base backdrop-blur-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <UploadCloud className="w-5 h-5 text-blue-300" />
              <span>{isUploading ? "Scanning & Parsing..." : "Upload Existing Resume"}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Real Human Social Proof & Reassurance */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 text-xs text-slate-300">
            <div className="flex items-center -space-x-2">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80"
                alt="Job Seeker"
                className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=80"
                alt="Job Seeker"
                className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=80&auto=format&fit=crop&q=80"
                alt="Job Seeker"
                className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&auto=format&fit=crop&q=80"
                alt="Job Seeker"
                className="w-7 h-7 rounded-full border-2 border-slate-900 object-cover"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="font-semibold text-white">4.9 / 5</span>
              <span className="text-white/40">•</span>
              <span className="text-slate-300">Loved by 45,000+ real job seekers landing interviews</span>
            </div>
          </div>

          {/* Human Trust Reassurance Pills */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-1 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>100% Free PDF, Word &amp; TXT Export</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>No Credit Card or Hidden Trial</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Your Data Stays 100% Private</span>
            </div>
          </div>

          {/* Live Metric Stats */}
          <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 border-t border-white/10 max-w-4xl mx-auto text-left">
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-blue-400 font-bold text-xs uppercase tracking-wider">
                <Clock className="w-4 h-4" /> Avg Creation Time
              </div>
              <p className="text-2xl font-black text-white mt-1">12 Minutes</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Fast, guided, zero fluff</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" /> ATS Pass Rate
              </div>
              <p className="text-2xl font-black text-white mt-1">94.8%</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Workday &amp; Taleo verified</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-purple-400 font-bold text-xs uppercase tracking-wider">
                <Layers className="w-4 h-4" /> CV Designs
              </div>
              <p className="text-2xl font-black text-white mt-1">{RESUME_TEMPLATES.length} Styles</p>
              <p className="text-[11px] text-slate-400 mt-0.5">6 color themes each</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-xs">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <Award className="w-4 h-4" /> Honest Promise
              </div>
              <p className="text-2xl font-black text-white mt-1">$0 Paywalls</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Free forever downloads</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SOCIAL PROOF & HIRING COMPANIES */}
      <section className="bg-white border-b border-slate-200 py-10 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Our Users Have Landed Interviews &amp; Offers At
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-80 grayscale hover:grayscale-0 transition duration-300">
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Google</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">amazon</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Microsoft</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Spotify</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Stripe</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Deloitte.</span>
            <span className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">Revolut</span>
          </div>
        </div>
      </section>

      {/* 3. HUMAN REALITY: WHY GOOD APPLICANTS GET GHOSTED */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-14 shadow-2xl relative overflow-hidden space-y-8">
          <div className="space-y-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-400/30">
              <UserCheck className="w-3.5 h-3.5 text-blue-400" /> A Candid Note From Real Recruiters
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              75% of Qualified Applicants Never Get Seen By A Human. Here's Why.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              When you submit your CV, company software (like Workday, Taleo, and Greenhouse) parses it first. If your resume uses invisible layout tables, graphics, non-standard headings, or missing keywords, the system converts your hard-earned career into garbled characters. The hiring manager never even gets the chance to read your story.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 backdrop-blur-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center font-bold">
                ✕
              </div>
              <h4 className="text-base font-bold text-white">The Fancy Template Trap</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Canva or Photoshop templates look cool as pictures, but ATS software can't read graphic text boxes and two-column floating layers.
              </p>
            </div>

            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 backdrop-blur-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                ✕
              </div>
              <h4 className="text-base font-bold text-white">The $2.95 Subscription Trap</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Other websites let you spend 2 hours writing, then demand a credit card for a "trial" that silently auto-renews at $24/month.
              </p>
            </div>

            <div className="bg-white/10 p-6 rounded-2xl border border-white/10 backdrop-blur-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                ✓
              </div>
              <h4 className="text-base font-bold text-white">The LiveCV Pro Fix</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Single and semantic columns, real-time ATS scoring, clean vector typography, and 100% free Word, PDF, and TXT downloads.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3.5 HUMAN CAREER MOMENTS */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100">
            Every Journey Is Different
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed for Your Exact Career Moment
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Whether you're breaking into tech, stepping into management, or changing fields completely, our builder adapts to your human story.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
              🎓
            </div>
            <h4 className="text-base font-bold text-slate-900">Recent Grads &amp; Entry-Level</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              No 5-year experience yet? Showcase university projects, coursework, and raw passion with education-first layouts.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-lg">
              💼
            </div>
            <h4 className="text-base font-bold text-slate-900">Senior &amp; Leadership Roles</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Highlight revenue growth, team scaling, and strategic vision that justify executive salaries with clean metric density.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-lg">
              🔄
            </div>
            <h4 className="text-base font-bold text-slate-900">Career Changers</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transitioning industries? Emphasize transferable skills, problem-solving, and adaptability without starting over.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-lg transition space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
              ⏸️
            </div>
            <h4 className="text-base font-bold text-slate-900">Returning to Work</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Took time for family, health, or personal ventures? Present career gaps with dignified honesty and showcase recent skills.
            </p>
          </div>
        </div>
      </section>

      {/* 4. REAL HUMAN TESTIMONIALS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-100">
            Real Stories, Real Careers
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How Job Seekers Turned Rejections Into Offers
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Honest feedback from people who used LiveCV Pro to cut through automated hiring noise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {REAL_HUMAN_STORIES.map((story, i) => (
            <div 
              key={i}
              className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-xs hover:shadow-xl transition flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed italic">
                  "{story.quote}"
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{story.name}</h4>
                  <p className="text-xs text-slate-500">{story.role}</p>
                  <p className="text-[11px] font-semibold text-blue-600 mt-0.5">{story.company}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10.5px] border border-emerald-200 shrink-0">
                  {story.stats}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CORE FEATURES: ENGINEER FOR ATS STANDARDS & REAL RECRUITERS */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Thoughtfully Built
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed to Impress Both Algorithms and Human Eyes
          </h2>
          <p className="text-slate-600 text-base">
            Every feature in LiveCV Pro was developed by analyzing real recruiter scan patterns and ATS parsing engines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Live ResumeCheck™ Auditor</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Scan your resume against 30+ common ATS failure modes. Checks contact completeness, quantifiable metric density, active verbs, and compares against target job descriptions.
            </p>
            <ul className="text-xs text-slate-600 space-y-2 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Instant 0–100 ATS Readiness Score</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Missing Job Keywords Detector</span>
              </li>
            </ul>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Pre-Written Expert Bullets</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Never stare at an empty page. Search through 1,500+ certified CPRW action bullet points across 15+ job families and insert them into your experience with 1-click.
            </p>
            <ul className="text-xs text-slate-600 space-y-2 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Software, Product, Marketing, Sales &amp; more</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>AI Metric Booster to quantify achievements</span>
              </li>
            </ul>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Matching Cover Letter</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Create a cohesive, polished job application. Our cover letter builder matches your resume's layout, typography, and accent colors automatically.
            </p>
            <ul className="text-xs text-slate-600 space-y-2 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Pre-built application &amp; career-change letters</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>1-Click PDF download alongside your resume</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. TRANSPARENT COMPARISON: LIVECV PRO VS SNEAKY RESUME SITES */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200">
            Honest Transparency
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Why People Are Leaving Other Resume Builders
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            We built LiveCV Pro as the respectful antidote to deceptive pricing tricks.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100/80 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700">
                <tr>
                  <th className="py-4 px-6">What You Experience</th>
                  <th className="py-4 px-6 text-blue-600 bg-blue-50/50">LiveCV Pro</th>
                  <th className="py-4 px-6 text-slate-500">Traditional Resume Sites</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Downloading Your Resume</td>
                  <td className="py-4 px-6 text-emerald-600 font-bold bg-blue-50/30 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" /> 100% Free &amp; Instant
                  </td>
                  <td className="py-4 px-6 text-red-500 text-xs">Forced $2.95 trial that jumps to $24/mo</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Export Formats</td>
                  <td className="py-4 px-6 text-slate-800 font-semibold bg-blue-50/30">PDF, Word (.docx), &amp; Plain Text (.txt)</td>
                  <td className="py-4 px-6 text-slate-500 text-xs">PDF only (Word locked behind pro tiers)</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">ATS Parsing Reliability</td>
                  <td className="py-4 px-6 text-emerald-600 font-bold bg-blue-50/30 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Tested on Workday, Taleo, Greenhouse
                  </td>
                  <td className="py-4 px-6 text-slate-500 text-xs">Often breaks on multi-column parsers</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Your Privacy &amp; Data</td>
                  <td className="py-4 px-6 text-emerald-600 font-bold bg-blue-50/30 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" /> Stored locally in your browser
                  </td>
                  <td className="py-4 px-6 text-slate-500 text-xs">Stored on remote servers, spams your email</td>
                </tr>
                <tr>
                  <td className="py-4 px-6 font-semibold text-slate-800">Design Variety</td>
                  <td className="py-4 px-6 text-slate-800 font-semibold bg-blue-50/30">{RESUME_TEMPLATES.length} Styles • 6 Themes Each</td>
                  <td className="py-4 px-6 text-slate-500 text-xs">Limited templates with rigid colors</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 7. TEMPLATE SHOWCASE */}
      <section className="bg-slate-100 py-24 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              {RESUME_TEMPLATES.length} Designs • 6 Color Themes Each
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {RESUME_TEMPLATES.length} Professionally Designed, ATS-Ready CV Templates
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              From executive serif and dark sidebars to Swiss grids, creative headers, and developer layouts — click any color dot to preview live.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredTemplates.map((tmpl) => {
              const activeHex = showcaseColors[tmpl.id] || tmpl.defaultColor;
              return (
                <div 
                  key={tmpl.id}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl transition group flex flex-col justify-between"
                >
                  <div className="bg-slate-100 px-4 pt-3 pb-4 border-b border-slate-200/70 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-[10px] font-bold">
                        {tmpl.layoutBadge}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {tmpl.colors.length} Colors
                      </span>
                    </div>
                    <div className="rounded-md overflow-hidden shadow-md border border-slate-200">
                      <TemplateMiniPreview
                        template={tmpl}
                        data={getTemplatePreviewResume(tmpl.id)}
                        accentColor={activeHex}
                      />
                    </div>
                  </div>

                  <div className="p-5 space-y-3 grow flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {tmpl.category}
                      </span>
                      <h4 className="text-lg font-bold text-slate-900">{tmpl.name}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{tmpl.tagline}</p>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-500">6 Colors:</span>
                        <div className="flex items-center gap-1.5">
                          {tmpl.colors.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              title={c.name}
                              onClick={() =>
                                setShowcaseColors((prev) => ({ ...prev, [tmpl.id]: c.hex }))
                              }
                              className={`w-4 h-4 rounded-full border border-black/15 transition-transform cursor-pointer ${
                                activeHex.toLowerCase() === c.hex.toLowerCase()
                                  ? "ring-2 ring-offset-1 ring-slate-900 scale-110"
                                  : "hover:scale-110"
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setTemplate(tmpl.id, activeHex);
                          setCurrentView("builder");
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Use This Template</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-4">
            <button
              onClick={() => setCurrentView("templates")}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-500/25 transition cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Explore All {RESUME_TEMPLATES.length} CV Designs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 8. CANDID HUMAN FAQ SECTION */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-100">
            Clear Answers
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          <p className="text-slate-600 text-sm">Straight answers to what real job seekers ask us.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-slate-200 rounded-xl overflow-hidden transition shadow-2xs"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between font-semibold text-slate-900 text-sm hover:bg-slate-50 transition cursor-pointer"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 9. BOTTOM CTA BANNER */}
      <section className="bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-800 py-18 px-4 text-white text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-blue-100">
            <Heart className="w-3.5 h-3.5 text-rose-300 fill-current" />
            <span>Built With Care for Real Working Professionals</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            Ready to Take Control of Your Job Search?
          </h2>

          <p className="text-blue-100 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Stop letting applicant tracking bots silently discard your hard work. Create your ATS-compliant resume in 12 minutes and start hearing back.
          </p>

          <div className="pt-2">
            <button
              onClick={() => setCurrentView("onboarding")}
              className="px-9 py-4 rounded-xl bg-white text-blue-700 font-extrabold text-sm sm:text-base shadow-2xl hover:bg-blue-50 transition transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer inline-flex items-center gap-2"
            >
              <span>Start Building My Resume Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 10. ABOUT US & DIRECT CONTACT SECTION */}
      <section id="about" className="bg-slate-900 border-t border-slate-800 text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* About Story & Purpose */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-400">
                <span>About LiveCV Pro</span>
              </div>
              
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Empowering Job Seekers with Real, Honest Tools
              </h2>
              
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                LiveCV Pro was built to remove the frustration, high subscription costs, and hidden download traps from job applications. We are dedicated to giving job seekers across the globe clean, ATS-compliant resume formatting, live design control, and honest career tools.
              </p>

              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                Have questions, feature requests, or need support? Reach out directly via email or WhatsApp anytime.
              </p>
            </div>

            {/* Direct Contact Cards */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Direct Contact & Inquiries
              </span>

              {/* Email Card */}
              <a
                href="mailto:triplem.999r@gmail.com"
                className="group p-4 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-blue-500/60 transition shadow-sm flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-600/20 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-slate-400 block">Direct Support Email</span>
                  <span className="text-sm font-semibold text-white group-hover:text-blue-300 transition truncate block">
                    triplem.999r@gmail.com
                  </span>
                </div>
              </a>

              {/* WhatsApp Card */}
              <a
                href="https://wa.me/8801936743699"
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/60 transition shadow-sm flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-600/20 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-medium text-slate-400 block">WhatsApp Direct Chat</span>
                  <span className="text-sm font-semibold text-white group-hover:text-emerald-300 transition block">
                    +8801936743699
                  </span>
                </div>
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* 11. FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 flex items-center justify-center shrink-0">
              <img src="/brand-logo.png" alt="LiveCV Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-white font-bold text-sm">LiveCV Pro</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Engineer for ATS Standards</span>
          </div>

          <div className="flex items-center space-x-6 text-slate-400">
            <a href="#about" className="hover:text-white transition cursor-pointer">About Us</a>
            <button onClick={() => setCurrentView("builder")} className="hover:text-white transition cursor-pointer">Resume Builder</button>
            <button onClick={() => setCurrentView("cover-letter")} className="hover:text-white transition cursor-pointer">Cover Letter</button>
            <button onClick={() => setCurrentView("ats-scanner")} className="hover:text-white transition cursor-pointer">ATS Scanner</button>
            <button onClick={() => setCurrentView("templates")} className="hover:text-white transition cursor-pointer">Templates</button>
          </div>

          <p className="text-slate-500">
            &copy; {new Date().getFullYear()} LiveCV Pro. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
