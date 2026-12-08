import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  MapPin,
  PackageSearch,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PublicLayout } from '@/components/AppComponents';
import { useCampus } from '@/context/CampusContext';
import { HeroCampusCanvas } from '@/three/CampusCanvas';
import { CampusFallback2D } from '@/three/CampusCanvas';
import { CAMERA_PRESETS, type CameraPresetKey } from '@/three/CampusScene3D';
import { getRoleHomeRoute } from '@/components/AppComponents';
import { computeFacultyRatingSummary } from '@/services/analyticsService';
import { askCampusAssistant } from '@/services/aiService';
import { formatDateShort } from '@/utils/formatters';

const ACADEMIC_PREVIEW_CHART = [
  { course: 'CS601', score: 90, attendance: 91 },
  { course: 'AI602', score: 86, attendance: 85 },
  { course: 'CS603', score: 80, attendance: 78 },
  { course: 'EC604', score: 82, attendance: 88 },
];

const WORKFLOW_STEPS = [
  { step: 'Submitted', detail: 'Student logs issue with building, floor, room & photo' },
  { step: 'Under Review', detail: 'AI triages category & Admin prioritizes urgency' },
  { step: 'Assigned', detail: 'Routed to specialized Electrical, IT or Plumbing staff' },
  { step: 'In Progress', detail: 'Technician posts live field repair notes' },
  { step: 'Resolved', detail: 'Verified completion & student notified automatically' },
];

export const LandingPage: React.FC = () => {
  const {
    user,
    facilities,
    faculty,
    publicFeedback,
    studyMaterials,
    announcements,
    events,
    structures,
    departments,
    setAiDrawerOpen,
    setAiMessages,
  } = useCampus();
  const navigate = useNavigate();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedBuildingCode, setSelectedBuildingCode] = useState<string>('MAIN');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('overview');
  const [explore2DMode, setExplore2DMode] = useState(false);

  const [miniPrompt, setMiniPrompt] = useState('');
  const [miniReply, setMiniReply] = useState<string | null>(null);
  const [miniModeLabel, setMiniModeLabel] = useState<string | null>(null);
  const [miniBusy, setMiniBusy] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const ratio = Math.min(1, Math.max(0, y / 750));
      setScrollProgress(ratio);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const selectedStructure = useMemo(
    () => structures.find((s) => s.code === selectedBuildingCode) || structures[0],
    [selectedBuildingCode, structures]
  );

  const totalStudents = useMemo(
    () => departments.reduce((acc, d) => acc + d.studentCount, 0),
    [departments]
  );

  const totalFacultyCount = useMemo(
    () => departments.reduce((acc, d) => acc + d.facultyCount, 0),
    [departments]
  );

  const runHomepageAiQuery = async (promptText: string) => {
    const cleaned = promptText.trim();
    if (!cleaned || miniBusy) return;
    setMiniBusy(true);
    try {
      const res = await askCampusAssistant(cleaned, [], {
        user,
        facilities,
        faculty,
        events,
        materials: studyMaterials,
      });
      setMiniReply(res.reply);
      setMiniModeLabel(res.providerLabel);
    } finally {
      setMiniBusy(false);
    }
  };

  return (
    <PublicLayout>
      {/* SECTION 1: CINEMATIC 3D HERO */}
      <section className="relative min-h-[86vh] flex items-center overflow-hidden border-b border-slate-800/70">
        {/* Full-bleed 3D Campus Environment */}
        <div className="absolute inset-0 z-0">
          <HeroCampusCanvas
            structures={structures}
            selectedCode={selectedBuildingCode}
            onSelectStructure={(s) => setSelectedBuildingCode(s.code)}
            scrollProgress={scrollProgress}
            showLabels={false}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B17]/95 via-[#060B17]/80 to-[#060B17]/15 pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060B17] to-transparent pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl space-y-6 drop-shadow-[0_2px_14px_rgba(6,11,23,0.95)]"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F1B34]/85 border border-cyanx-400/35 text-xs font-medium text-cyanx-300 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-cyanx-400" />
              AI-Powered Smart Campus Platform • Single Building 3D Twin
            </div>

            <div className="space-y-3">
              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-[1.08]">
                Welcome to <span className="gradient-text">CampusNexa.ai</span>
              </h1>
              <p className="font-display text-lg sm:text-2xl font-semibold text-cyanx-300">
                One Campus. One Platform. Every Student Need.
              </p>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Experience a smarter campus where academics, facilities, faculty, student services and artificial intelligence come together.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#interactive-campus"
                className="btn-cyan px-6 py-3 text-sm sm:text-base"
              >
                <Compass className="w-4 h-4" />
                Explore College
              </a>
              <Link
                to={user ? getRoleHomeRoute(user.role) : '/login'}
                className="btn-primary px-6 py-3 text-sm sm:text-base"
              >
                {user ? 'Open My Dashboard' : 'Login to Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setAiDrawerOpen(true)}
                className="btn-secondary px-5 py-3 text-sm"
              >
                <Bot className="w-4 h-4 text-cyanx-400" />
                Ask AI Copilot
              </button>
            </div>

            {/* Live Building Telemetry Pill */}
            {selectedStructure && (
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#0B1325]/85 border border-slate-700/70 backdrop-blur-md text-xs text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-cyanx-400 animate-pulse" />
                <span>
                  3D Focus: <strong className="text-white">{selectedStructure.name}</strong> ({selectedStructure.zone})
                </span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: CAMPUS STATISTICS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Active Students', value: `${totalStudents.toLocaleString()}+`, accent: 'text-cyanx-300' },
            { label: 'Faculty Mentors', value: `${totalFacultyCount}+`, accent: 'text-electric-400' },
            { label: 'Smart Facilities', value: `${facilities.length}`, accent: 'text-iris-400' },
            { label: 'Digital Library Docs', value: `${studyMaterials.length}+ Packs`, accent: 'text-emerald-400' },
            { label: 'Building Wings', value: '4 Wings + Plaza', accent: 'text-cyanx-300' },
            { label: 'Campus SLA Uptime', value: '99.4%', accent: 'text-sky-300' },
          ].map((stat) => (
            <div key={stat.label} className="glass-panel p-4 text-center">
              <p className={`font-display font-bold text-2xl sm:text-3xl ${stat.accent}`}>{stat.value}</p>
              <p className="text-xs text-slate-400 mt-1 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: STUDENT SERVICES OVERVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Unified Digital Hub</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Student Services Overview
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md">
            Every essential academic, residential, career, and campus support service accessible in one unified interface.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Academic Portal', desc: 'Private marks, attendance tracking, timetable & exams.', to: '/academics', icon: <GraduationCap className="w-5 h-5 text-cyanx-400" /> },
            { title: 'Digital Library', desc: 'Unit notes, PYQs, practical manuals & PDF previews.', to: '/library', icon: <BookOpen className="w-5 h-5 text-electric-400" /> },
            { title: 'Issue Reporting', desc: 'Report classroom, hostel, Wi-Fi or lab problems.', to: '/student/complaints/new', icon: <Wrench className="w-5 h-5 text-amber-400" /> },
            { title: 'AI Doubt Solver', desc: 'Instant AI walkthroughs & faculty response routing.', to: '/doubts', icon: <HelpCircle className="w-5 h-5 text-iris-400" /> },
            { title: 'AI Notes Summarizer', desc: 'Condense lectures into concepts & practice questions.', to: '/ai-summarizer', icon: <Sparkles className="w-5 h-5 text-cyanx-300" /> },
            { title: 'Placement Portal', desc: 'Campus drives, internships & interview prep packs.', to: '/placements', icon: <Briefcase className="w-5 h-5 text-emerald-400" /> },
            { title: 'Lost & Found', desc: 'Report or recover misplaced electronics & ID cards.', to: '/lost-found', icon: <PackageSearch className="w-5 h-5 text-sky-400" /> },
            { title: 'Confidential Grievances', desc: 'Private submission channel to administration cell.', to: '/grievances', icon: <ShieldAlert className="w-5 h-5 text-rose-400" /> },
          ].map((svc) => (
            <Link key={svc.title} to={svc.to} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#152546] border border-slate-700/80 flex items-center justify-center">
                  {svc.icon}
                </div>
                <h3 className="font-display font-semibold text-base text-white">{svc.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{svc.desc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-cyanx-300">
                Open Module <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 4: CAMPUS FACILITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Campus Infrastructure</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Campus Facilities Directory
            </h2>
          </div>
          <Link to="/facilities" className="btn-secondary text-xs sm:text-sm">
            Explore All {facilities.length} Facilities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {facilities.slice(0, 6).map((fac) => (
            <div key={fac.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-cyanx-400/10 text-cyanx-300 border border-cyanx-400/25">
                    {fac.category}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-300">{fac.status}</span>
                </div>
                <h3 className="font-display font-semibold text-lg text-white">{fac.name}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{fac.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-300">
                <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-cyanx-400" /> {fac.location}</p>
                <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-electric-400" /> {fac.operatingHours}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: FACULTY HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-iris-400">Mentors & Researchers</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Faculty Highlights & Verified Ratings
            </h2>
          </div>
          <Link to="/faculty" className="btn-secondary text-xs sm:text-sm">
            Full Faculty Directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {faculty.slice(0, 3).map((prof) => {
            const rating = computeFacultyRatingSummary(prof.id, publicFeedback);
            const initials = prof.name
              .replace(/^(Dr\.|Prof\.)\s+/i, '')
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => s[0])
              .join('');

            return (
              <div key={prof.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${prof.avatarGradient} flex items-center justify-center font-display font-bold text-white shadow-md`}
                      >
                        {initials}
                      </div>
                      <div>
                        <h3 className="font-display font-semibold text-base text-white">{prof.name}</h3>
                        <p className="text-xs text-cyanx-300">{prof.designation}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {rating.reviewCount > 0 ? rating.overallAverage.toFixed(1) : '—'}
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-3">{prof.department} • {prof.qualifications}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {prof.subjectsTaught.slice(0, 2).map((sub) => (
                      <span key={sub} className="text-[11px] px-2 py-0.5 rounded-md bg-[#152546] text-slate-300 border border-slate-700/70">
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className={prof.consultationAvailable ? 'text-emerald-300' : 'text-slate-400'}>
                    {prof.consultationAvailable ? 'Consultation Open' : 'By Appointment'}
                  </span>
                  <Link to="/faculty" className="text-cyanx-300 hover:underline font-medium">
                    View Profile & Rate →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 6: ACADEMIC MANAGEMENT PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="glass-panel p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyanx-300 bg-cyanx-400/10 border border-cyanx-400/25 px-3 py-1 rounded-full">
              <GraduationCap className="w-3.5 h-3.5" /> Academic Management Portal
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Marks, Attendance & Live Timetables — Privately Scoped
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Students view only their own internal, practical, and semester performance alongside real-time attendance warnings. Authorized faculty update records with instant notifications.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-[#080F20] border border-slate-800">
                <p className="text-xs text-slate-400">Threshold Alerts</p>
                <p className="text-sm font-semibold text-white mt-0.5">&lt; 75% Auto-Warning</p>
              </div>
              <div className="p-3 rounded-xl bg-[#080F20] border border-slate-800">
                <p className="text-xs text-slate-400">Row Level Security</p>
                <p className="text-sm font-semibold text-emerald-300 mt-0.5">Strict Student Isolation</p>
              </div>
            </div>
            <div className="pt-2">
              <Link to="/academics" className="btn-primary">
                Explore Academic System <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 glass-panel-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Illustrative Semester Performance & Attendance Preview</h3>
                <p className="text-xs text-slate-400">Sample course telemetry (login for your private records)</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-electric-500/20 text-electric-400 border border-electric-400/30">
                Sample Preview
              </span>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ACADEMIC_PREVIEW_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="course" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px', color: '#F8FAFC' }}
                  />
                  <Bar dataKey="score" name="Score (%)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="attendance" name="Attendance (%)" fill="#6366F1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: CAMPUS ISSUE REPORTING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Closed-Loop Maintenance</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Campus Issue Reporting Pipeline
            </h2>
          </div>
          <Link
            to={user?.role === 'student' ? '/student/complaints/new' : '/login'}
            className="btn-cyan text-xs sm:text-sm"
          >
            <AlertTriangle className="w-4 h-4" />
            Report a Campus Issue
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {WORKFLOW_STEPS.map((item, idx) => (
            <div key={item.step} className="glass-panel p-5 relative">
              <div className="flex items-center justify-between mb-3">
                <span className="w-7 h-7 rounded-lg bg-cyanx-400/15 border border-cyanx-400/35 text-cyanx-300 font-display font-bold text-xs flex items-center justify-center">
                  0{idx + 1}
                </span>
                <CheckCircle2 className="w-4 h-4 text-slate-500" />
              </div>
              <h3 className="font-display font-semibold text-base text-white">{item.step}</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 8: DIGITAL LIBRARY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Open Academic Repository</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Digital Library & Study Materials
            </h2>
          </div>
          <Link to="/library" className="btn-secondary text-xs sm:text-sm">
            Open Full Library ({studyMaterials.length}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {studyMaterials.slice(0, 4).map((mat) => (
            <div key={mat.id} className="glass-card-hover p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] mb-2.5">
                  <span className="px-2 py-0.5 rounded-full bg-electric-500/15 text-electric-400 border border-electric-400/30">
                    {mat.materialType}
                  </span>
                  <span className="text-slate-400">Sem {mat.semester}</span>
                </div>
                <h3 className="font-display font-semibold text-sm text-white line-clamp-2">{mat.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{mat.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-cyanx-400" /> {mat.downloads} downloads
                </span>
                <Link to="/library" className="text-cyanx-300 font-medium hover:underline">
                  Preview PDF →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 9: AI CAMPUS ASSISTANT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="glass-panel-elevated p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-iris-400 bg-iris-500/15 border border-iris-400/30 px-3 py-1 rounded-full">
              <Bot className="w-3.5 h-3.5" /> Server-Secured Intelligence
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Meet Your 24/7 AI Campus & Academic Copilot
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Ask conceptual programming questions, summarize lecture PDFs, locate campus facilities, or learn how to submit maintenance complaints — protected by strict privacy guards.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                'Explain Transformer self-attention',
                'Where is the Medical Clinic?',
                'How do I file a Wi-Fi complaint?',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    setMiniPrompt(suggestion);
                    runHomepageAiQuery(suggestion);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full bg-[#152546] border border-slate-700 text-slate-200 hover:border-cyanx-400/50 hover:text-cyanx-300 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/ai-assistant" className="btn-primary">
                Open Full AI Assistant <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/ai-summarizer" className="btn-secondary">
                Try AI Notes Summarizer
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#060B17]/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runHomepageAiQuery(miniPrompt);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={miniPrompt}
                onChange={(e) => setMiniPrompt(e.target.value)}
                placeholder="Ask CampusNexa.ai anything..."
                className="input-field"
              />
              <button type="submit" disabled={miniBusy || !miniPrompt.trim()} className="btn-cyan px-4">
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="min-h-[155px] rounded-xl bg-[#0B1325] border border-slate-800/90 p-4 text-xs sm:text-sm text-slate-200 whitespace-pre-line leading-relaxed">
              {miniBusy ? (
                <span className="text-cyanx-300">Analyzing campus & academic context...</span>
              ) : miniReply ? (
                <>
                  {miniModeLabel && (
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-iris-500/20 text-iris-400 border border-iris-400/30 mb-2">
                      {miniModeLabel}
                    </span>
                  )}
                  <div>{miniReply}</div>
                  <button
                    type="button"
                    onClick={() => {
                      setAiMessages((prev) => [
                        ...prev,
                        { id: `hp-u-${Date.now()}`, role: 'user', content: miniPrompt || 'Campus query', timestamp: new Date().toISOString() },
                        { id: `hp-a-${Date.now()}`, role: 'assistant', mode: 'demo', content: miniReply, timestamp: new Date().toISOString() },
                      ]);
                      setAiDrawerOpen(true);
                    }}
                    className="mt-3 text-xs text-cyanx-300 hover:underline font-medium"
                  >
                    Continue in AI Chat Drawer →
                  </button>
                </>
              ) : (
                <span className="text-slate-400">
                  Click a suggested chip or type any academic or campus question above for an instant answer.
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: LATEST ANNOUNCEMENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Official Circulars</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Latest Announcements
            </h2>
          </div>
          <Link to="/events" className="btn-secondary text-xs sm:text-sm">
            View Notice Board <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {announcements.slice(0, 4).map((ann) => (
            <div key={ann.id} className="glass-panel p-5 flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-cyanx-400/10 border border-cyanx-400/30 flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 text-cyanx-400" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/30">
                    {ann.category}
                  </span>
                  {ann.isPinned && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                      Pinned
                    </span>
                  )}
                  <span className="text-[11px] text-slate-500">{formatDateShort(ann.createdAt)}</span>
                </div>
                <h3 className="font-display font-semibold text-base text-white">{ann.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ann.content}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 11: UPCOMING EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-iris-400">Campus Life & Innovation</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Upcoming Events & Hackathons
            </h2>
          </div>
          <Link to="/events" className="btn-secondary text-xs sm:text-sm">
            All Events & RSVP <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {events.slice(0, 4).map((evt) => (
            <div key={evt.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-iris-500/20 text-iris-400 border border-iris-400/30 font-medium">
                    {evt.category}
                  </span>
                  <span className="text-slate-400">{formatDateShort(evt.date)}</span>
                </div>
                <h3 className="font-display font-semibold text-base text-white">{evt.title}</h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-3">{evt.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs">
                <p className="text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyanx-400 shrink-0" /> {evt.venue}
                </p>
                <Link to="/events" className="inline-flex items-center gap-1 text-cyanx-300 font-medium hover:underline">
                  <Calendar className="w-3.5 h-3.5" /> Register / Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 12: INTERACTIVE SINGLE BUILDING EXPLORATION */}
      <section id="interactive-campus" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-800/60">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Single College Building 3D Prototype</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              Interactive Single Building Exploration
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Drag to orbit, scroll to zoom, switch camera presets, or click any wing of Dr. D. Y. Patil College of Engineering &amp; Innovation to inspect floors and services.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setExplore2DMode(false);
                  setCameraPreset(key);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                  !explore2DMode && cameraPreset === key
                    ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                    : 'bg-[#0F1B34] text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setExplore2DMode((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 ${
                explore2DMode
                  ? 'bg-iris-500/20 text-iris-400 border-iris-400/45'
                  : 'bg-[#0F1B34] text-slate-300 border-slate-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> {explore2DMode ? 'Switch to 3D' : '2D Schematic'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[420px] rounded-2xl overflow-hidden border border-cyanx-400/25 bg-[#060B17]">
            {explore2DMode ? (
              <CampusFallback2D
                structures={structures}
                selectedCode={selectedBuildingCode}
                onSelectStructure={(s) => setSelectedBuildingCode(s.code)}
              />
            ) : (
              <HeroCampusCanvas
                structures={structures}
                selectedCode={selectedBuildingCode}
                onSelectStructure={(s) => setSelectedBuildingCode(s.code)}
                preset={cameraPreset}
                interactive
              />
            )}
          </div>

          <div className="lg:col-span-4 glass-panel p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Select Building Wing</p>
                <div className="grid grid-cols-2 gap-2 mt-2.5">
                  {structures.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedBuildingCode(s.code)}
                      className={`px-3 py-2 rounded-xl text-left text-xs border transition-colors ${
                        selectedBuildingCode === s.code
                          ? 'bg-cyanx-400/15 text-white border-cyanx-400/50'
                          : 'bg-[#080F20] text-slate-300 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <span className="font-display font-bold block text-[11px] text-cyanx-300">{s.code}</span>
                      <span className="truncate block">{s.name.split(' ').slice(0, 2).join(' ')}</span>
                    </button>
                  ))}
                </div>
              </div>

              {selectedStructure && (
                <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyanx-300">{selectedStructure.zone}</span>
                    <span className="text-xs text-slate-400">{selectedStructure.floors} Floors</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{selectedStructure.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{selectedStructure.description}</p>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate('/campus-map')}
                className="btn-primary flex-1 text-xs"
              >
                <Compass className="w-4 h-4" /> Location Directory
              </button>
              <button
                type="button"
                onClick={() => navigate('/facilities')}
                className="btn-secondary flex-1 text-xs"
              >
                <Building2 className="w-4 h-4" /> Facilities
              </button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
