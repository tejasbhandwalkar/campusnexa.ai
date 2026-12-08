import React, { useMemo, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Building2, Bus, Clock, Compass, Cpu, Dumbbell, FlaskConical, HeartPulse, HelpCircle, Home, Mail, MapPin, Phone, Presentation, Search, ShieldAlert, Utensils, Award, MessageSquarePlus, ShieldCheck, Star, X, AlertCircle, BookCheck, CalendarDays, CheckCircle2, GraduationCap, Lock, Download, Eye, FileText, Plus, Sparkles, Trash2, ArrowRight, Navigation, Database, Globe, Layers, BellRing, Calendar, Pin, PackageSearch, Bookmark, Briefcase, FileCode2, Bot, Loader2, Send, FileUp, Paperclip, UserCheck } from 'lucide-react';
import { PublicLayout } from '@/components/AppComponents';
import { useCampus } from '@/context/CampusContext';
import { type FacilityCategory, type FacultyProfile, type LibraryCategory, type MaterialType, type StudyMaterial, type Announcement, type CampusEvent, type LostFoundItem, type Grievance, type NotesSummaryResult } from '@/types/campus';
import { computeFacultyRatingSummary, computeStudentAcademicsSummary } from '@/services/analyticsService';
import { formatDateShort, buildStudyMaterialPdfBlob, readTextOrPdfFile, formatDateTime } from '@/utils/formatters';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CampusFallback2D } from '@/three/CampusCanvas';
import { askCampusAssistant, summarizeStudyNotes, generateDoubtExplanation } from '@/services/aiService';

// --- src/pages/public/FacilitiesPage.tsx ---
const CATEGORY_LIST: Array<'All' | FacilityCategory> = [
  'All',
  'Library',
  'Canteen',
  'Hostel',
  'Sports facilities',
  'Transportation',
  'Laboratories',
  'Computer rooms',
  'Seminar halls',
  'Student helpdesk',
  'Administrative office',
  'Medical assistance',
  'Emergency contacts',
];

function getFacilityIcon(category: FacilityCategory) {
  switch (category) {
    case 'Library':
      return <BookOpen className="w-5 h-5 text-cyanx-400" />;
    case 'Canteen':
      return <Utensils className="w-5 h-5 text-amber-400" />;
    case 'Hostel':
      return <Home className="w-5 h-5 text-electric-400" />;
    case 'Sports facilities':
      return <Dumbbell className="w-5 h-5 text-emerald-400" />;
    case 'Transportation':
      return <Bus className="w-5 h-5 text-sky-400" />;
    case 'Laboratories':
      return <FlaskConical className="w-5 h-5 text-iris-400" />;
    case 'Computer rooms':
      return <Cpu className="w-5 h-5 text-cyanx-300" />;
    case 'Seminar halls':
      return <Presentation className="w-5 h-5 text-blue-400" />;
    case 'Student helpdesk':
      return <HelpCircle className="w-5 h-5 text-cyanx-400" />;
    case 'Administrative office':
      return <Building2 className="w-5 h-5 text-indigo-400" />;
    case 'Medical assistance':
      return <HeartPulse className="w-5 h-5 text-rose-400" />;
    case 'Emergency contacts':
      return <ShieldAlert className="w-5 h-5 text-rose-400" />;
  }
}

export const FacilitiesPage: React.FC = () => {
  const { facilities } = useCampus();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FacilityCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | '24/7'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((f) => {
      const catOk = selectedCategory === 'All' || f.category === selectedCategory;
      const statusOk = statusFilter === 'All' || f.status === statusFilter;
      const qOk =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.location.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q);
      return catOk && statusOk && qOk;
    });
  }, [facilities, search, selectedCategory, statusFilter]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Campus Directory</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">
              Campus Facilities & Essential Services
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              Explore libraries, dining commons, smart hostels, GPU labs, medical care, transit shuttles, and 24/7 emergency helplines.
            </p>
          </div>
          <Link to="/campus-map" className="btn-secondary text-xs sm:text-sm shrink-0">
            <Compass className="w-4 h-4 text-cyanx-400" /> Open Location Directory
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="glass-panel p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by facility name, location, or service..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Open' | '24/7')}
              className="input-field sm:w-44"
              aria-label="Filter by operating status"
            >
              <option value="All">All Hours</option>
              <option value="Open">Standard Open</option>
              <option value="24/7">24/7 Emergency/Hostel</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                    : 'bg-[#080F20] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Facility Cards */}
        {filtered.length === 0 ? (
          <div className="glass-panel p-12 text-center text-slate-400 text-sm">
            No facilities matched your current filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((fac) => (
              <div key={fac.id} className="glass-card-hover p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-11 h-11 rounded-xl bg-[#152546] border border-slate-700/80 flex items-center justify-center">
                      {getFacilityIcon(fac.category)}
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                        fac.status === '24/7'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                          : fac.status === 'Maintenance'
                            ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                            : 'bg-cyanx-400/15 text-cyanx-300 border-cyanx-400/35'
                      }`}
                    >
                      {fac.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cyanx-300">{fac.category}</p>
                    <h2 className="font-display font-bold text-lg text-white mt-0.5">{fac.name}</h2>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{fac.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {fac.highlights.map((h) => (
                      <span
                        key={h}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#080F20] text-slate-300 border border-slate-800"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-cyanx-400 shrink-0" />
                    <span>{fac.location} ({fac.building})</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-electric-400 shrink-0" />
                    <span>{fac.operatingHours}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{fac.contactPhone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-iris-400 shrink-0" />
                    <span>{fac.contactEmail}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/FacultyDirectoryPage.tsx ---
const RATING_CATEGORIES = [
  { key: 'teachingQuality', label: 'Teaching Quality' },
  { key: 'explanationQuality', label: 'Explanation Quality' },
  { key: 'doubtSolving', label: 'Doubt Solving' },
  { key: 'punctuality', label: 'Punctuality' },
  { key: 'overallExperience', label: 'Overall Experience' },
] as const;

export const FacultyDirectoryPage: React.FC = () => {
  const { user, faculty, departments, publicFeedback, submitFeedback } = useCampus();
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const [selectedFaculty, setSelectedFaculty] = useState<FacultyProfile | null>(null);
  const [ratingTarget, setRatingTarget] = useState<FacultyProfile | null>(null);
  const [subjectName, setSubjectName] = useState('');
  const [scores, setScores] = useState({
    teachingQuality: 5,
    explanationQuality: 5,
    doubtSolving: 5,
    punctuality: 5,
    overallExperience: 5,
  });
  const [writtenFeedback, setWrittenFeedback] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faculty.filter((f) => {
      const deptOk = deptFilter === 'All' || f.department === deptFilter;
      const availOk = !onlyAvailable || f.consultationAvailable;
      const qOk =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        f.subjectsTaught.some((s) => s.toLowerCase().includes(q));
      return deptOk && availOk && qOk;
    });
  }, [faculty, search, deptFilter, onlyAvailable]);

  const openRatingModal = (prof: FacultyProfile) => {
    setRatingTarget(prof);
    setSubjectName(prof.subjectsTaught[0] || '');
    setScores({
      teachingQuality: 5,
      explanationQuality: 5,
      doubtSolving: 5,
      punctuality: 5,
      overallExperience: 5,
    });
    setWrittenFeedback('');
    setFormError(null);
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingTarget) return;
    setFormError(null);
    setSubmitting(true);
    try {
      await submitFeedback({
        facultyId: ratingTarget.id,
        subjectName,
        ...scores,
        writtenFeedback,
      });
      setRatingTarget(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-iris-400">Academic Mentorship</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">
              Faculty Directory & Verified Student Ratings
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              Search professors by name, department, or subject. Verified students can submit one moderated anonymous rating per eligible course.
            </p>
          </div>
          {!user && (
            <Link to="/login" className="btn-primary text-xs sm:text-sm shrink-0">
              Sign in as Student to Submit Feedback
            </Link>
          )}
        </div>

        {/* Filter Controls */}
        <div className="glass-panel p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by teacher name, subject (e.g. Raft, Deep Learning), or department..."
              className="input-field pl-10"
            />
          </div>
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="input-field md:w-64"
            aria-label="Filter by department"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#080F20] border border-slate-800 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded border-slate-600 text-cyanx-400"
            />
            Consultation Open Only
          </label>
        </div>

        {/* Faculty Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prof) => {
            const rating = computeFacultyRatingSummary(prof.id, publicFeedback);
            const initials = prof.name
              .replace(/^(Dr\.|Prof\.)\s+/i, '')
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => s[0])
              .join('');

            return (
              <div key={prof.id} className="glass-card-hover p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${prof.avatarGradient} flex items-center justify-center font-display font-bold text-lg text-white shrink-0`}
                      >
                        {initials}
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-lg text-white">{prof.name}</h2>
                        <p className="text-xs text-cyanx-300 font-medium">{prof.designation}</p>
                        <p className="text-[11px] text-slate-400">{prof.department}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {rating.reviewCount > 0 ? rating.overallAverage.toFixed(1) : '—'}
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 space-y-1.5">
                    <p className="flex items-center gap-2">
                      <Award className="w-3.5 h-3.5 text-iris-400 shrink-0" />
                      <span>{prof.qualifications} • {prof.experienceYears} yrs exp.</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-cyanx-400 shrink-0" />
                      <span>{prof.officeHours}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-electric-400 shrink-0" />
                      <span>{prof.cabinLocation}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{prof.officialEmail}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {prof.subjectsTaught.map((sub) => (
                      <span
                        key={sub}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-[#080F20] text-slate-300 border border-slate-800"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedFaculty(prof)}
                    className="btn-secondary py-2 px-3 text-xs flex-1"
                  >
                    Reviews ({rating.reviewCount})
                  </button>
                  {user?.role === 'student' && (
                    <button
                      type="button"
                      onClick={() => openRatingModal(prof)}
                      className="btn-primary py-2 px-3 text-xs flex-1"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" /> Rate Faculty
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Faculty Profile & Reviews Drawer/Modal */}
        {selectedFaculty && (
          <div
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedFaculty(null)}
          >
            <div
              className="w-full max-w-2xl glass-panel-elevated p-6 max-h-[85vh] overflow-y-auto space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-white">{selectedFaculty.name}</h2>
                  <p className="text-xs text-cyanx-300">
                    {selectedFaculty.designation} • {selectedFaculty.department}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFaculty(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{selectedFaculty.bio}</p>

              {/* Category Averages */}
              {(() => {
                const summary = computeFacultyRatingSummary(selectedFaculty.id, publicFeedback);
                const reviews = publicFeedback.filter((f) => f.facultyId === selectedFaculty.id);

                return (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      {[
                        { label: 'Teaching', val: summary.teachingQuality },
                        { label: 'Clarity', val: summary.explanationQuality },
                        { label: 'Doubt Solving', val: summary.doubtSolving },
                        { label: 'Punctuality', val: summary.punctuality },
                        { label: 'Overall', val: summary.overallAverage },
                      ].map((metric) => (
                        <div key={metric.label} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-center">
                          <p className="font-display font-bold text-lg text-amber-300">
                            {summary.reviewCount > 0 ? metric.val.toFixed(1) : '—'}
                          </p>
                          <p className="text-[11px] text-slate-400">{metric.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-white">Verified Student Feedback ({reviews.length})</h3>
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                          <ShieldCheck className="w-3.5 h-3.5" /> Student Identities Protected
                        </span>
                      </div>

                      {reviews.length === 0 ? (
                        <p className="text-xs text-slate-400 p-4 rounded-xl bg-[#080F20] border border-slate-800">
                          No verified reviews yet for this faculty member.
                        </p>
                      ) : (
                        reviews.map((rev) => (
                          <div key={rev.id} className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-1.5">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-cyanx-300">{rev.subjectName}</span>
                              <span className="text-amber-300 font-semibold">★ {rev.overallExperience}/5</span>
                            </div>
                            <p className="text-sm text-slate-200">{rev.writtenFeedback}</p>
                            <p className="text-[11px] text-slate-500">
                              {rev.verifiedLabel} • {formatDateShort(rev.createdAt)}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Verified Feedback Submission Modal */}
        {ratingTarget && (
          <div
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setRatingTarget(null)}
          >
            <div
              className="w-full max-w-lg glass-panel-elevated p-6 max-h-[90vh] overflow-y-auto space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display font-bold text-lg text-white">Submit Verified Feedback</h2>
                  <p className="text-xs text-slate-400">
                    For <strong className="text-cyanx-300">{ratingTarget.name}</strong> • One verified review per course; your identity stays strictly private.
                  </p>
                </div>
                <button type="button" onClick={() => setRatingTarget(null)} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Eligible Subject</label>
                  <select
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="input-field"
                  >
                    {ratingTarget.subjectsTaught.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  {RATING_CATEGORIES.map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#080F20] border border-slate-800">
                      <span className="text-xs text-slate-200 font-medium">{label}</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setScores((prev) => ({ ...prev, [key]: star }))}
                            className="p-0.5"
                            aria-label={`${label} ${star} stars`}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                star <= scores[key] ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Constructive Written Feedback (Moderated)
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={writtenFeedback}
                    onChange={(e) => setWrittenFeedback(e.target.value)}
                    placeholder="Share helpful observations on teaching clarity, course pacing, and doubt support..."
                    className="input-field"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setRatingTarget(null)} className="btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? 'Submitting...' : 'Submit Verified Rating'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/AcademicsPage.tsx ---
const TIMETABLE_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

export const AcademicsPage: React.FC = () => {
  const { user, marks, attendance, timetable, exams, assignments, toggleAssignmentSubmission } = useCampus();
  const [selectedDay, setSelectedDay] = useState<'All' | (typeof TIMETABLE_DAYS)[number]>('Monday');

  const academics = useMemo(() => computeStudentAcademicsSummary(marks, attendance), [marks, attendance]);

  const filteredTimetable = useMemo(
    () => (selectedDay === 'All' ? timetable : timetable.filter((t) => t.dayOfWeek === selectedDay)),
    [selectedDay, timetable]
  );

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Academic Management System</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">
              Marks, Attendance & University Timetable
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              Strict role-based isolation: students inspect only their own academic records, while authorized faculty manage official marks and attendance.
            </p>
          </div>
          {user?.role === 'faculty' && (
            <Link to="/faculty-portal/marks" className="btn-primary text-xs sm:text-sm">
              Open Faculty Marks Editor →
            </Link>
          )}
          {user?.role === 'student' && (
            <Link to="/student/dashboard" className="btn-secondary text-xs sm:text-sm">
              Open Student Dashboard →
            </Link>
          )}
        </div>

        {/* Private Marks & Attendance Section */}
        {user?.role === 'student' ? (
          <>
            {academics.lowAttendanceSubjects.length > 0 && (
              <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-200">Low Attendance Alert (&lt; 75%)</p>
                  <p className="text-xs text-amber-100/90 mt-0.5">
                    {academics.lowAttendanceSubjects.map((s) => `${s.subjectCode} (${s.percentage}%)`).join(', ')} — please meet your course instructor.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="glass-panel p-5">
                <p className="text-xs text-slate-400">Student ID</p>
                <p className="font-display font-bold text-lg text-white mt-1">{user.studentRollNo}</p>
                <p className="text-xs text-cyanx-300">Semester {user.semester} • Sec {user.section}</p>
              </div>
              <div className="glass-panel p-5">
                <p className="text-xs text-slate-400">Average Subject Score</p>
                <p className="font-display font-bold text-2xl text-cyanx-300 mt-1">{academics.averagePercentage}%</p>
                <p className="text-xs text-slate-400">CGPA: {user.cgpa?.toFixed(2)}</p>
              </div>
              <div className="glass-panel p-5">
                <p className="text-xs text-slate-400">Overall Attendance</p>
                <p className="font-display font-bold text-2xl text-emerald-300 mt-1">{academics.overallAttendancePct}%</p>
                <p className="text-xs text-slate-400">{attendance.length} Enrolled Courses</p>
              </div>
              <div className="glass-panel p-5">
                <p className="text-xs text-slate-400">Access Policy</p>
                <p className="font-display font-bold text-sm text-emerald-300 mt-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Read-Only Private
                </p>
                <p className="text-xs text-slate-400 mt-1">Scoped strictly to {user.fullName}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 glass-panel p-5 overflow-x-auto">
                <h2 className="font-display font-bold text-lg text-white mb-4">Subject-Wise Marks (Read-Only)</h2>
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="pb-2.5 font-medium">Subject</th>
                      <th className="pb-2.5 font-medium">Internal (/30)</th>
                      <th className="pb-2.5 font-medium">Practical (/20)</th>
                      <th className="pb-2.5 font-medium">External (/50)</th>
                      <th className="pb-2.5 font-medium">Total</th>
                      <th className="pb-2.5 font-medium">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {marks.map((m) => {
                      const total = m.internalMarks + m.practicalMarks + m.externalMarks;
                      return (
                        <tr key={m.id} className="text-slate-200">
                          <td className="py-3 pr-3">
                            <span className="font-semibold text-white">{m.subjectCode}</span>
                            <p className="text-xs text-slate-400">{m.subjectName}</p>
                          </td>
                          <td className="py-3">{m.internalMarks}</td>
                          <td className="py-3">{m.practicalMarks}</td>
                          <td className="py-3">{m.externalMarks}</td>
                          <td className="py-3 font-semibold text-cyanx-300">{total}/100</td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-xs font-bold">
                              {m.grade}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="lg:col-span-5 glass-panel p-5">
                <h2 className="font-display font-bold text-lg text-white mb-4">Performance & Attendance Chart</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={academics.chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="subject" stroke="#94A3B8" fontSize={12} />
                      <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px' }} />
                      <Bar dataKey="total" name="Total Marks" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="attendance" name="Attendance %" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Subject Attendance + Assignments */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-panel p-5 space-y-3">
                <h2 className="font-display font-bold text-lg text-white">Subject-Wise & Monthly Attendance</h2>
                {attendance.map((att) => {
                  const pct = att.totalClasses > 0 ? Math.round((att.attendedClasses / att.totalClasses) * 100) : 100;
                  const low = pct < 75;
                  return (
                    <div key={att.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-white">
                          {att.subjectCode} — {att.subjectName}
                        </span>
                        <span className={`font-bold ${low ? 'text-amber-300' : 'text-emerald-300'}`}>
                          {pct}% ({att.attendedClasses}/{att.totalClasses})
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${low ? 'bg-amber-400' : 'bg-cyanx-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400">Period: {att.month}</p>
                    </div>
                  );
                })}
              </div>

              <div className="glass-panel p-5 space-y-3">
                <h2 className="font-display font-bold text-lg text-white">Active Assignments & Exams</h2>
                {assignments.map((asg) => {
                  const submitted = asg.submittedByStudentIds.includes(user.id);
                  return (
                    <div key={asg.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-cyanx-300">{asg.subjectCode} • Due {formatDateShort(asg.dueDate)}</p>
                        <p className="text-sm font-semibold text-white">{asg.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{asg.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAssignmentSubmission(asg.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1 ${
                          submitted
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-electric-600 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {submitted ? 'Submitted' : 'Mark Submitted'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <div className="glass-panel-elevated p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cyanx-400/15 border border-cyanx-400/35 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-cyanx-400" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-white">Private Academic Records Protected</h2>
                <p className="text-sm text-slate-300 mt-1">
                  Marks, GPA, and individual attendance are strictly private. Sign in as a Student to view your personal academic record, or as Faculty/Admin to manage class records.
                </p>
              </div>
            </div>
            <Link to="/login" className="btn-primary shrink-0">
              <GraduationCap className="w-4 h-4" /> Login to View Records
            </Link>
          </div>
        )}

        {/* Institutional Weekly Timetable + Upcoming Exams */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 glass-panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-cyanx-400" /> Daily & Weekly Timetable
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...TIMETABLE_DAYS] as const).map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                      selectedDay === day
                        ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                        : 'bg-[#080F20] text-slate-300 border-slate-800'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredTimetable.map((slot) => (
                <div
                  key={slot.id}
                  className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-cyanx-300">{slot.dayOfWeek}</span>
                      <span className="text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {slot.startTime} – {slot.endTime}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-iris-500/15 text-iris-400 border border-iris-400/30 text-[10px]">
                        {slot.sessionType}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white mt-1">
                      {slot.subjectCode}: {slot.subjectName}
                    </p>
                  </div>
                  <div className="text-xs text-slate-300 sm:text-right">
                    <p className="font-medium text-white">{slot.room}</p>
                    <p className="text-slate-400">{slot.facultyName}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <BookCheck className="w-5 h-5 text-electric-400" /> Examination Schedule
            </h2>
            {exams.map((ex) => (
              <div key={ex.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-cyanx-300">{ex.subjectCode}</span>
                  <span className="text-amber-300 font-medium">{formatDateShort(ex.date)}</span>
                </div>
                <p className="text-sm font-semibold text-white">{ex.subjectName}</p>
                <p className="text-xs text-slate-400">{ex.examType} • {ex.timeSlot}</p>
                <p className="text-xs text-slate-300">Venue: {ex.hall}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/DigitalLibraryPage.tsx ---
const LIB_CATEGORIES: Array<'All' | LibraryCategory> = [
  'All',
  'First Year Engineering',
  'Computer Science',
  'Artificial Intelligence and Machine Learning',
  'Electronics',
  'Mathematics',
  'Physics',
  'Programming',
  'Other departments',
];

const LIB_TYPES: Array<'All' | MaterialType> = [
  'All',
  'Subject-wise notes',
  'Unit-wise notes',
  'PDF documents',
  'Previous year question papers',
  'Practical manuals',
  'Assignments',
  'Reference materials',
];

export const DigitalLibraryPage: React.FC = () => {
  const { user, studyMaterials, uploadStudyMaterial, incrementMaterialDownload, deleteStudyMaterial } = useCampus();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | LibraryCategory>('All');
  const [materialType, setMaterialType] = useState<'All' | MaterialType>('All');
  const [semester, setSemester] = useState<number | 'All'>('All');

  const [previewItem, setPreviewItem] = useState<StudyMaterial | null>(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formCat, setFormCat] = useState<LibraryCategory>('Computer Science');
  const [formType, setFormType] = useState<MaterialType>('Unit-wise notes');
  const [formSubject, setFormSubject] = useState('Distributed Cloud Systems');
  const [formSemester, setFormSemester] = useState(6);
  const [formUnit, setFormUnit] = useState('Unit 1');
  const [formDesc, setFormDesc] = useState('');
  const [formContent, setFormContent] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>();
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | undefined>();

  useEffect(() => {
    if (!previewItem) {
      if (previewPdfUrl) URL.revokeObjectURL(previewPdfUrl);
      setPreviewPdfUrl(null);
      return;
    }
    const blob = buildStudyMaterialPdfBlob(previewItem);
    const url = URL.createObjectURL(blob);
    setPreviewPdfUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewItem]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studyMaterials.filter((m) => {
      const catOk = category === 'All' || m.category === category;
      const typeOk = materialType === 'All' || m.materialType === materialType;
      const semOk = semester === 'All' || m.semester === semester;
      const qOk =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.subjectName.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.uploaderName.toLowerCase().includes(q);
      return catOk && typeOk && semOk && qOk;
    });
  }, [studyMaterials, search, category, materialType, semester]);

  const handleDownload = async (mat: StudyMaterial) => {
    const blob = buildStudyMaterialPdfBlob(mat);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    await incrementMaterialDownload(mat.id);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await uploadStudyMaterial({
      title: formTitle,
      category: formCat,
      materialType: formType,
      subjectName: formSubject,
      semester: formSemester,
      unitLabel: formUnit,
      description: formDesc,
      contentText: formContent,
      fileDataUrl: uploadedDataUrl,
      fileName: uploadedFileName,
    });
    setUploadOpen(false);
    setFormTitle('');
    setFormDesc('');
    setFormContent('');
    setUploadedDataUrl(undefined);
    setUploadedFileName(undefined);
  };

  const canUpload = user?.role === 'faculty' || user?.role === 'admin';

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Open Study Hub</p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">
              CampusNexa.ai Digital Library
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-2xl">
              Browse unit-wise notes, previous year question papers, lab manuals, and reference PDFs with built-in preview & AI summarization.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/ai-summarizer')}
              className="btn-secondary text-xs sm:text-sm"
            >
              <Sparkles className="w-4 h-4 text-iris-400" /> AI Notes Summarizer
            </button>
            {canUpload && (
              <button type="button" onClick={() => setUploadOpen(true)} className="btn-primary text-xs sm:text-sm">
                <Plus className="w-4 h-4" /> Upload Material
              </button>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="glass-panel p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes, subjects, PYQs, or faculty uploader..."
                className="input-field pl-10"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value as 'All' | MaterialType)}
                className="input-field"
                aria-label="Filter by material type"
              >
                {LIB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Resource Types' : t}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                className="input-field"
                aria-label="Filter by semester"
              >
                <option value="All">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LIB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  category === cat
                    ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                    : 'bg-[#080F20] text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Library Grid */}
        {filtered.length === 0 ? (
          <div className="glass-panel p-12 text-center text-sm text-slate-400">
            No study materials matched your filter criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((mat) => (
              <div key={mat.id} className="glass-card-hover p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full bg-electric-500/15 text-electric-400 border border-electric-400/30 font-medium">
                      {mat.materialType}
                    </span>
                    <span className="text-slate-400">Sem {mat.semester} • {mat.unitLabel}</span>
                  </div>
                  <h2 className="font-display font-bold text-base text-white">{mat.title}</h2>
                  <p className="text-xs text-cyanx-300 font-medium">{mat.subjectName} • {mat.category}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{mat.description}</p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>By {mat.uploaderName}</span>
                    <span>{mat.downloads} downloads • {formatDateShort(mat.createdAt)}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(mat)}
                      className="btn-secondary py-1.5 px-3 text-xs flex-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyanx-400" /> Preview PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(mat)}
                      className="btn-primary py-1.5 px-3 text-xs flex-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/ai-summarizer', {
                          state: { title: mat.title, content: `${mat.description}\n\n${mat.contentText}` },
                        })
                      }
                      className="p-2 rounded-xl bg-iris-500/15 border border-iris-400/35 text-iris-400 hover:bg-iris-500/25"
                      title="Summarize with CampusNexa.ai"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                    {canUpload && (
                      <button
                        type="button"
                        onClick={() => deleteStudyMaterial(mat.id)}
                        className="p-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-300 hover:bg-rose-500/25"
                        title="Delete Material"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PDF Preview Modal */}
        {previewItem && (
          <div
            className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPreviewItem(null)}
          >
            <div
              className="w-full max-w-4xl glass-panel-elevated p-5 sm:p-6 max-h-[90vh] flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-cyanx-400" /> {previewItem.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {previewItem.subjectName} • {previewItem.materialType} • Uploaded by {previewItem.uploaderName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleDownload(previewItem)} className="btn-cyan py-1.5 px-3 text-xs">
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </button>
                  <button type="button" onClick={() => setPreviewItem(null)} className="p-1.5 text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 min-h-0 overflow-y-auto">
                <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#060B17] min-h-[340px]">
                  {previewPdfUrl ? (
                    <iframe title={previewItem.title} src={previewPdfUrl} className="w-full h-[380px]" />
                  ) : (
                    <div className="p-6 text-xs text-slate-400">Preparing PDF preview...</div>
                  )}
                </div>
                <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 overflow-y-auto max-h-[380px] space-y-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyanx-300">
                    <FileText className="w-3.5 h-3.5" /> Structured Text Reader
                  </span>
                  <p className="text-xs text-slate-300">{previewItem.description}</p>
                  <pre className="text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                    {previewItem.contentText}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Faculty Upload Modal */}
        {uploadOpen && (
          <div
            className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setUploadOpen(false)}
          >
            <div
              className="w-full max-w-xl glass-panel-elevated p-6 max-h-[90vh] overflow-y-auto space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-white">Upload Study Material</h2>
                <button type="button" onClick={() => setUploadOpen(false)} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleUploadSubmit} className="space-y-3.5">
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Material Title (e.g. Unit 4: Graph Algorithms Notes)"
                  className="input-field"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select value={formCat} onChange={(e) => setFormCat(e.target.value as LibraryCategory)} className="input-field">
                    {LIB_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select value={formType} onChange={(e) => setFormType(e.target.value as MaterialType)} className="input-field">
                    {LIB_TYPES.filter((t) => t !== 'All').map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    placeholder="Subject Name"
                    className="input-field"
                  />
                  <select value={formSemester} onChange={(e) => setFormSemester(Number(e.target.value))} className="input-field">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>Sem {s}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    placeholder="Unit Label"
                    className="input-field"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Short description of topics covered"
                  className="input-field"
                />
                <textarea
                  rows={4}
                  required
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Paste study notes content (or upload a .pdf / .txt / .md file below)..."
                  className="input-field"
                />
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Optional File (.pdf, .txt, .md)</label>
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,.csv"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const parsed = await readTextOrPdfFile(file);
                      setUploadedFileName(file.name);
                      setUploadedDataUrl(parsed.dataUrl);
                      if (!formContent) setFormContent(parsed.text);
                    }}
                    className="text-xs text-slate-300"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setUploadOpen(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Publish to Library</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/CampusNavigationPage.tsx ---
export const CampusNavigationPage: React.FC = () => {
  const { structures, facilities } = useCampus();
  const [search, setSearch] = useState('');
  const [selectedCode, setSelectedCode] = useState(structures[0]?.code || 'MAIN');
  const [fromCode, setFromCode] = useState('LEFT');
  const [toCode, setToCode] = useState('MAIN');

  const filteredStructures = useMemo(() => {
    const q = search.trim().toLowerCase();
    return structures.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.zone.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
    );
  }, [structures, search]);

  const routeInfo = useMemo(() => {
    const a = structures.find((s) => s.code === fromCode);
    const b = structures.find((s) => s.code === toCode);
    if (!a || !b) return null;
    const dx = a.position[0] - b.position[0];
    const dz = a.position[2] - b.position[2];
    const distMeters = Math.max(15, Math.round(Math.hypot(dx, dz) * 6));
    const walkMins = Math.max(1, Math.round(distMeters / 60));
    return { a, b, distMeters, walkMins };
  }, [fromCode, toCode, structures]);

  const selectedWing = structures.find((s) => s.code === selectedCode) || structures[0];
  const wingFacilities = useMemo(
    () => facilities.filter((f) => selectedWing && f.building === selectedWing.name),
    [facilities, selectedWing]
  );

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">
              Lightweight Location Directory
            </p>
            <h1 className="font-display font-bold text-3xl text-white mt-1 flex items-center gap-2.5">
              <Compass className="w-7 h-7 text-cyanx-400" /> Building Wing &amp; Room Location Directory
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Find classrooms, laboratories, offices, and student services across all wings of our single college building.
            </p>
          </div>
          <Link to="/#interactive-campus" className="btn-secondary text-xs shrink-0">
            Open Single 3D Building Explorer <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Corridor & Courtyard Walking Guide */}
        <div className="glass-panel p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4">
            <label className="block text-xs text-slate-400 mb-1">Starting Wing / Zone</label>
            <select value={fromCode} onChange={(e) => setFromCode(e.target.value)} className="input-field">
              {structures.map((s) => (
                <option key={s.id} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs text-slate-400 mb-1">Destination Wing / Zone</label>
            <select value={toCode} onChange={(e) => setToCode(e.target.value)} className="input-field">
              {structures.map((s) => (
                <option key={s.id} value={s.code}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4 p-3.5 rounded-xl bg-[#080F20] border border-cyanx-400/30 flex items-center gap-3">
            <Navigation className="w-5 h-5 text-cyanx-400 shrink-0" />
            {routeInfo && (
              <div className="text-xs">
                <p className="font-semibold text-white">
                  ~{routeInfo.distMeters} m • {routeInfo.walkMins} min courtyard walk
                </p>
                <p className="text-slate-400">
                  Via covered corridor or Central Courtyard walkway
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Lightweight 2D Architectural Courtyard Map + Wing Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[440px] rounded-2xl overflow-hidden border border-cyanx-400/25 bg-[#060B17]">
            <CampusFallback2D
              structures={structures}
              selectedCode={selectedCode}
              onSelectStructure={(s) => setSelectedCode(s.code)}
              title="Single College Building — 2D Wing Directory"
            />
          </div>

          <div className="lg:col-span-4 glass-panel p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter building wings or zones..."
                className="input-field pl-10"
              />
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {filteredStructures.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedCode(s.code)}
                  className={`w-full p-3 rounded-xl text-left border transition-colors ${
                    selectedCode === s.code
                      ? 'bg-cyanx-400/15 border-cyanx-400/45 text-white'
                      : 'bg-[#080F20] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cyanx-300">{s.code}</span>
                    <span className="text-slate-400">{s.zone}</span>
                  </div>
                  <p className="text-sm font-semibold mt-0.5">{s.name}</p>
                </button>
              ))}
            </div>

            {selectedWing && (
              <div className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 space-y-2 text-xs">
                <p className="font-semibold text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-cyanx-400" /> Located in {selectedWing.name}:
                </p>
                {wingFacilities.length === 0 ? (
                  <p className="text-slate-400">{selectedWing.description}</p>
                ) : (
                  <ul className="space-y-1 text-slate-300">
                    {wingFacilities.map((f) => (
                      <li key={f.id} className="flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-cyanx-400 shrink-0" /> {f.name} ({f.operatingHours})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/AboutPage.tsx ---
export const AboutPage: React.FC = () => {
  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Platform Architecture</p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
            About CampusNexa.ai
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-3xl">
            CampusNexa.ai unifies university academics, facilities, faculty mentorship, closed-loop maintenance, and AI-powered study copilots under one modern role-based operating system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              icon: <Layers className="w-5 h-5 text-cyanx-400" />,
              title: 'Single College Building 3D Prototype',
              desc: 'Built directly with procedural Three.js geometry (BoxGeometry, PlaneGeometry, CylinderGeometry, CanvasTexture) modeled on the Dr. D. Y. Patil College of Engineering & Innovation architectural complex—zero external 3D asset packs, with automatic 2D schematic fallback.',
            },
            {
              icon: <Lock className="w-5 h-5 text-emerald-400" />,
              title: 'Row Level Security & Student Privacy',
              desc: 'Marks, attendance, notifications, doubts, and confidential grievances are strictly scoped per student ID. Student identities stay hidden in public faculty ratings.',
            },
            {
              icon: <Cpu className="w-5 h-5 text-iris-400" />,
              title: 'Server-Side AI & Labeled Demo Mode',
              desc: 'AI Assistant and Notes Summarizer call Vercel serverless endpoints reading server-side API secrets, cleanly degrading to a clearly labeled Demo Engine when offline.',
            },
            {
              icon: <Database className="w-5 h-5 text-electric-400" />,
              title: 'Supabase PostgreSQL + Local Persistence',
              desc: 'Includes full PostgreSQL migrations, RLS policies, and storage buckets alongside a browser-persisted Local Demo Mode so every workflow runs immediately.',
            },
          ].map((card) => (
            <div key={card.title} className="glass-panel p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#152546] border border-slate-700/70 flex items-center justify-center">
                {card.icon}
              </div>
              <h2 className="font-display font-bold text-lg text-white">{card.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="glass-panel-elevated p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Four Role-Based Operational Portals
            </p>
            <h2 className="font-display font-bold text-xl text-white">
              Ready to explore Student, Faculty, Maintenance & Admin dashboards?
            </h2>
          </div>
          <div className="flex gap-2">
            <Link to="/login" className="btn-primary text-xs sm:text-sm">
              <Globe className="w-4 h-4" /> Launch Role Demo
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/EventsNoticesPage.tsx ---
export const EventsNoticesPage: React.FC = () => {
  const {
    user,
    events,
    announcements,
    toggleEventRegistration,
    saveAnnouncement,
    deleteAnnouncement,
    saveEvent,
    deleteEvent,
    addToast,
  } = useCampus();

  const [tab, setTab] = useState<'events' | 'announcements'>('events');
  const [search, setSearch] = useState('');
  const [evtCategory, setEvtCategory] = useState<string>('All');
  const [annCategory, setAnnCategory] = useState<string>('All');

  // Admin Create/Edit state
  const [annModal, setAnnModal] = useState<Partial<Announcement> | null>(null);
  const [evtModal, setEvtModal] = useState<Partial<CampusEvent> | null>(null);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      const catOk = evtCategory === 'All' || e.category === evtCategory;
      const qOk = !q || e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q) || e.venue.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [events, search, evtCategory]);

  const filteredAnnouncements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter((a) => {
      const catOk = annCategory === 'All' || a.category === annCategory;
      const qOk = !q || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [announcements, search, annCategory]);

  const isAdmin = user?.role === 'admin';

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Campus Calendar & Circulars</p>
            <h1 className="font-display font-bold text-3xl text-white mt-1">Events & Official Announcements</h1>
            <p className="text-sm text-slate-400 mt-1">
              Hackathons, workshops, seminars, exam notices, and institutional holiday bulletins.
            </p>
          </div>
          {isAdmin && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAnnModal({ title: '', category: 'Academic', content: '', isPinned: false })}
                className="btn-secondary text-xs"
              >
                <Plus className="w-4 h-4" /> New Notice
              </button>
              <button
                type="button"
                onClick={() =>
                  setEvtModal({
                    title: '',
                    category: 'Hackathon',
                    description: '',
                    date: '2026-12-28T10:00:00Z',
                    venue: 'Main Central Block • Seminar Hall',
                    organizer: 'CampusNexa.ai Innovation Cell',
                    registrationOpen: true,
                  })
                }
                className="btn-primary text-xs"
              >
                <Plus className="w-4 h-4" /> New Event
              </button>
            </div>
          )}
        </div>

        {/* Tabs & Search */}
        <div className="glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('events')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                tab === 'events'
                  ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                  : 'bg-[#080F20] text-slate-300 border-slate-800'
              }`}
            >
              Upcoming Events ({events.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('announcements')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
                tab === 'announcements'
                  ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                  : 'bg-[#080F20] text-slate-300 border-slate-800'
              }`}
            >
              Announcements & Notices ({announcements.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 flex-1 md:max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, venue, or notice details..."
                className="input-field pl-10"
              />
            </div>
            {tab === 'events' ? (
              <select value={evtCategory} onChange={(e) => setEvtCategory(e.target.value)} className="input-field sm:w-44">
                {['All', 'Hackathon', 'Workshop', 'Seminar', 'Competition', 'Cultural', 'Tech Fest'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            ) : (
              <select value={annCategory} onChange={(e) => setAnnCategory(e.target.value)} className="input-field sm:w-44">
                {['All', 'Examination', 'Holiday', 'Academic', 'General', 'Placement'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Content */}
        {tab === 'events' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEvents.map((evt) => {
              const registered = user ? evt.registeredUserIds.includes(user.id) : false;
              return (
                <div key={evt.id} className="glass-card-hover p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-full bg-iris-500/20 text-iris-400 border border-iris-400/35 font-medium">
                        {evt.category}
                      </span>
                      <span className="text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-cyanx-400" /> {formatDateShort(evt.date)}
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-xl text-white">{evt.title}</h2>
                    <p className="text-sm text-slate-300 leading-relaxed">{evt.description}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyanx-400" /> {evt.venue} • Organized by {evt.organizer}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) {
                          addToast({ type: 'info', title: 'Login Required', message: 'Sign in to RSVP for campus events.' });
                          return;
                        }
                        toggleEventRegistration(evt.id);
                      }}
                      className={`text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 ${
                        registered
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'btn-primary'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {registered ? 'Registered (Click to Cancel)' : `RSVP Now (${evt.registeredUserIds.length} joined)`}
                    </button>

                    {isAdmin && (
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => setEvtModal(evt)} className="btn-secondary py-1.5 px-3 text-xs">
                          Edit
                        </button>
                        <button type="button" onClick={() => deleteEvent(evt.id)} className="btn-danger py-1.5 px-2.5 text-xs">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnnouncements.map((ann) => (
              <div key={ann.id} className="glass-panel p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-cyanx-400/15 border border-cyanx-400/35 flex items-center justify-center shrink-0">
                    <BellRing className="w-5 h-5 text-cyanx-400" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-400/30">
                        {ann.category}
                      </span>
                      {ann.isPinned && (
                        <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        {ann.authorName} • {formatDateShort(ann.createdAt)}
                      </span>
                    </div>
                    <h2 className="font-display font-bold text-lg text-white">{ann.title}</h2>
                    <p className="text-sm text-slate-300 leading-relaxed">{ann.content}</p>
                  </div>
                </div>

                {isAdmin && (
                  <div className="flex gap-2 shrink-0">
                    <button type="button" onClick={() => setAnnModal(ann)} className="btn-secondary py-1.5 px-3 text-xs">
                      Edit
                    </button>
                    <button type="button" onClick={() => deleteAnnouncement(ann.id)} className="btn-danger py-1.5 px-3 text-xs">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Admin Announcement Modal */}
        {annModal && (
          <div className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg glass-panel-elevated p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-white">
                  {annModal.id ? 'Edit Announcement' : 'Publish Announcement'}
                </h2>
                <button type="button" onClick={() => setAnnModal(null)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveAnnouncement({
                    id: annModal.id,
                    title: annModal.title || '',
                    category: (annModal.category as Announcement['category']) || 'Academic',
                    content: annModal.content || '',
                    isPinned: Boolean(annModal.isPinned),
                  });
                  setAnnModal(null);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  value={annModal.title || ''}
                  onChange={(e) => setAnnModal({ ...annModal, title: e.target.value })}
                  placeholder="Announcement Title"
                  className="input-field"
                />
                <select
                  value={annModal.category || 'Academic'}
                  onChange={(e) => setAnnModal({ ...annModal, category: e.target.value as Announcement['category'] })}
                  className="input-field"
                >
                  {['Examination', 'Holiday', 'Academic', 'General', 'Placement'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <textarea
                  rows={4}
                  required
                  value={annModal.content || ''}
                  onChange={(e) => setAnnModal({ ...annModal, content: e.target.value })}
                  placeholder="Full notice description..."
                  className="input-field"
                />
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={Boolean(annModal.isPinned)}
                    onChange={(e) => setAnnModal({ ...annModal, isPinned: e.target.checked })}
                  />
                  Pin this notice to top
                </label>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setAnnModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Notice</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Admin Event Modal */}
        {evtModal && (
          <div className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg glass-panel-elevated p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-white">
                  {evtModal.id ? 'Edit Event' : 'Create Campus Event'}
                </h2>
                <button type="button" onClick={() => setEvtModal(null)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveEvent({
                    id: evtModal.id,
                    title: evtModal.title || '',
                    category: (evtModal.category as CampusEvent['category']) || 'Hackathon',
                    description: evtModal.description || '',
                    date: evtModal.date || new Date().toISOString(),
                    venue: evtModal.venue || '',
                    organizer: evtModal.organizer || '',
                    registrationOpen: evtModal.registrationOpen ?? true,
                  });
                  setEvtModal(null);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  value={evtModal.title || ''}
                  onChange={(e) => setEvtModal({ ...evtModal, title: e.target.value })}
                  placeholder="Event Title"
                  className="input-field"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={evtModal.category || 'Hackathon'}
                    onChange={(e) => setEvtModal({ ...evtModal, category: e.target.value as CampusEvent['category'] })}
                    className="input-field"
                  >
                    {['Hackathon', 'Workshop', 'Seminar', 'Competition', 'Cultural', 'Tech Fest'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    type="date"
                    required
                    value={(evtModal.date || '').slice(0, 10)}
                    onChange={(e) => setEvtModal({ ...evtModal, date: `${e.target.value}T10:00:00Z` })}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={evtModal.venue || ''}
                    onChange={(e) => setEvtModal({ ...evtModal, venue: e.target.value })}
                    placeholder="Venue"
                    className="input-field"
                  />
                  <input
                    type="text"
                    required
                    value={evtModal.organizer || ''}
                    onChange={(e) => setEvtModal({ ...evtModal, organizer: e.target.value })}
                    placeholder="Organizer"
                    className="input-field"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={evtModal.description || ''}
                  onChange={(e) => setEvtModal({ ...evtModal, description: e.target.value })}
                  placeholder="Event description..."
                  className="input-field"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setEvtModal(null)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Event</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/LostFoundPage.tsx ---
export const LostFoundPage: React.FC = () => {
  const { user, lostFound, createLostFoundItem, markLostFoundClaimed } = useCampus();
  const [filterType, setFilterType] = useState<'All' | 'Lost' | 'Found'>('All');
  const [search, setSearch] = useState('');

  const [itemType, setItemType] = useState<'Lost' | 'Found'>('Lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LostFoundItem['category']>('Electronics');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactHint, setContactHint] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return lostFound.filter((item) => {
      const typeOk = filterType === 'All' || item.itemType === filterType;
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return typeOk && qOk;
    });
  }, [lostFound, filterType, search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createLostFoundItem({
      itemType,
      title,
      category,
      location,
      dateLabel: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      description,
      contactHint,
    });
    setTitle('');
    setLocation('');
    setDescription('');
    setContactHint('');
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Campus Recovery Desk</p>
          <h1 className="font-display font-bold text-3xl text-white mt-1 flex items-center gap-2.5">
            <PackageSearch className="w-7 h-7 text-cyanx-400" /> Lost & Found Portal
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Report lost belongings or list found items handed over to Student Helpdesk.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Post Form */}
          <div className="lg:col-span-4 glass-panel p-5 h-fit">
            {!user ? (
              <div className="space-y-3 text-center py-6">
                <p className="text-sm text-slate-300">Sign in to post a Lost or Found item.</p>
                <Link to="/login" className="btn-primary inline-flex text-xs">Login to Report</Link>
              </div>
            ) : (
              <form onSubmit={handleCreate} className="space-y-3">
                <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-cyanx-400" /> Report Lost or Found
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {(['Lost', 'Found'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setItemType(t)}
                      className={`py-2 rounded-xl text-xs font-semibold border ${
                        itemType === t
                          ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                          : 'bg-[#080F20] text-slate-300 border-slate-800'
                      }`}
                    >
                      {t} Item
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Item Name (e.g. Silver Calculator)"
                  className="input-field"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as LostFoundItem['category'])}
                  className="input-field"
                >
                  {['Electronics', 'ID Card / Keys', 'Books & Notes', 'Bag / Apparel', 'Other'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Last seen / found location"
                  className="input-field"
                />
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Identifying marks or color..."
                  className="input-field"
                />
                <input
                  type="text"
                  required
                  value={contactHint}
                  onChange={(e) => setContactHint(e.target.value)}
                  placeholder="Pickup / verification instructions"
                  className="input-field"
                />
                <button type="submit" className="btn-primary w-full">Publish Listing</button>
              </form>
            )}
          </div>

          {/* Items Feed */}
          <div className="lg:col-span-8 space-y-4">
            <div className="glass-panel p-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items or locations..."
                  className="input-field pl-10"
                />
              </div>
              <div className="flex gap-1.5">
                {(['All', 'Lost', 'Found'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFilterType(t)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                      filterType === t
                        ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                        : 'bg-[#080F20] text-slate-300 border-slate-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((item) => (
                <div key={item.id} className="glass-card-hover p-5 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-semibold border ${
                          item.itemType === 'Lost'
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                        }`}
                      >
                        {item.itemType}
                      </span>
                      <span className="text-slate-400">{item.dateLabel}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-white">{item.title}</h3>
                    <p className="text-xs text-slate-300">{item.description}</p>
                    <p className="text-xs text-cyanx-300 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" /> {item.location}
                    </p>
                    <p className="text-[11px] text-slate-400">Handover: {item.contactHint}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className={`text-xs font-semibold ${item.status === 'Claimed' ? 'text-emerald-300' : 'text-amber-300'}`}>
                      Status: {item.status}
                    </span>
                    {item.status === 'Open' && user && (user.id === item.reportedBy || user.role === 'admin') && (
                      <button
                        type="button"
                        onClick={() => markLostFoundClaimed(item.id)}
                        className="btn-secondary py-1 px-2.5 text-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Mark Claimed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/PlacementsPage.tsx ---
export const PlacementsPage: React.FC = () => {
  const { user, placements, togglePlacementAction, addToast } = useCampus();
  const [typeFilter, setTypeFilter] = useState<'All' | 'Full-Time' | 'Internship' | 'Drive'>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return placements.filter((p) => {
      const tOk = typeFilter === 'All' || p.opportunityType === typeFilter;
      const qOk =
        !q ||
        p.companyName.toLowerCase().includes(q) ||
        p.roleTitle.toLowerCase().includes(q) ||
        p.prepNotes.toLowerCase().includes(q);
      return tOk && qOk;
    });
  }, [placements, typeFilter, search]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">Career & Industry Cell</p>
          <h1 className="font-display font-bold text-3xl text-white mt-1 flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-cyanx-400" /> Placement & Career Portal
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Upcoming placement drives, summer internships, CGPA eligibility indicators, and role-specific preparation roadmaps.
          </p>
        </div>

        {/* Filters */}
        <div className="glass-panel p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, or preparation topics..."
              className="input-field pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Full-Time', 'Internship', 'Drive'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                  typeFilter === t
                    ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                    : 'bg-[#080F20] text-slate-300 border-slate-800'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Drive Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const bookmarked = user ? item.bookmarkedUserIds.includes(user.id) : false;
            const applied = user ? item.appliedUserIds.includes(user.id) : false;
            const eligible =
              user?.role === 'student' && user.cgpa !== undefined
                ? user.cgpa >= item.minCgpa
                : null;

            return (
              <div key={item.id} className="glass-card-hover p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-electric-500/15 text-electric-400 border border-electric-400/30 font-medium">
                      {item.opportunityType}
                    </span>
                    <span className="font-display font-bold text-emerald-300">{item.packageLabel}</span>
                  </div>

                  <div>
                    <h2 className="font-display font-bold text-lg text-white">{item.companyName}</h2>
                    <p className="text-sm text-cyanx-300 font-medium">{item.roleTitle}</p>
                  </div>

                  <div className="text-xs text-slate-300 space-y-1">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyanx-400" />
                      Drive Date: {formatDateShort(item.driveDate)} • Apply by {formatDateShort(item.deadline)}
                    </p>
                    <p>Min CGPA: {item.minCgpa.toFixed(1)}</p>
                    {eligible !== null && (
                      <p className={eligible ? 'text-emerald-300 font-semibold' : 'text-amber-300 font-semibold'}>
                        {eligible ? 'You meet CGPA eligibility' : 'Below minimum CGPA threshold'}
                      </p>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
                    <p className="text-[11px] font-semibold text-iris-400 flex items-center gap-1">
                      <FileCode2 className="w-3.5 h-3.5" /> Preparation Focus
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.prepNotes}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        addToast({ type: 'info', title: 'Login Required', message: 'Sign in as Student to apply for drives.' });
                        return;
                      }
                      togglePlacementAction(item.id, 'apply');
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      applied ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'btn-primary'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {applied ? 'Applied' : 'Apply for Drive'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        addToast({ type: 'info', title: 'Login Required' });
                        return;
                      }
                      togglePlacementAction(item.id, 'bookmark');
                    }}
                    className={`p-2 rounded-xl border ${
                      bookmarked
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                        : 'bg-[#080F20] text-slate-300 border-slate-800'
                    }`}
                    aria-label="Bookmark opportunity"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/GrievancePortalPage.tsx ---
const GRIEVANCE_CATEGORIES: Grievance['category'][] = [
  'Academic Evaluation',
  'Examination',
  'Administrative',
  'Hostel & Dining',
  'Scholarship & Finance',
  'Safety & Conduct',
];

export const GrievancePortalPage: React.FC = () => {
  const { user, grievances, submitGrievance } = useCampus();
  const [category, setCategory] = useState<Grievance['category']>('Academic Evaluation');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await submitGrievance({ category, subject, details });
      setSubject('');
      setDetails('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-rose-400">Confidential Resolution Channel</p>
          <h1 className="font-display font-bold text-3xl text-white mt-1 flex items-center gap-2.5">
            <ShieldAlert className="w-7 h-7 text-rose-400" /> Student Grievance Portal
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Submit sensitive academic, evaluation, or administrative grievances privately. Records are strictly isolated to you and the authorized Grievance Officer.
          </p>
        </div>

        {!user || user.role !== 'student' ? (
          <div className="glass-panel-elevated p-8 text-center space-y-3">
            <Lock className="w-10 h-10 text-cyanx-400 mx-auto" />
            <h2 className="font-display font-bold text-xl text-white">Student Authentication Required</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Grievances are strictly confidential. Sign in with a Student account to submit or track your grievances, or open the Admin Grievance Desk if you are an Administrator.
            </p>
            <Link to={user?.role === 'admin' ? '/admin/grievances' : '/login'} className="btn-primary inline-flex">
              {user?.role === 'admin' ? 'Open Admin Grievance Desk' : 'Sign In as Student'}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handleSubmit} className="lg:col-span-5 glass-panel p-6 space-y-4 h-fit">
              <h2 className="font-display font-bold text-lg text-white">Submit Confidential Grievance</h2>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Grievance['category'])}
                  className="input-field"
                >
                  {GRIEVANCE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Concise summary of your concern"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Detailed Explanation</label>
                <textarea
                  rows={5}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Provide dates, course codes, or administrative reference numbers..."
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy ? 'Submitting...' : 'Submit Confidential Grievance'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display font-bold text-lg text-white">Your Confidential Submissions ({grievances.length})</h2>
              {grievances.length === 0 ? (
                <div className="glass-panel p-8 text-center text-sm text-slate-400">
                  You have no active grievances.
                </div>
              ) : (
                grievances.map((g) => (
                  <div key={g.id} className="glass-panel p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-cyanx-300 font-semibold">{g.trackingCode} • {g.category}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-semibold border ${
                          g.status === 'Resolved'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                            : 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                        }`}
                      >
                        {g.status}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-white">{g.subject}</h3>
                    <p className="text-xs sm:text-sm text-slate-300">{g.details}</p>
                    {g.adminResolution && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200">
                        <strong>Official Resolution:</strong> {g.adminResolution}
                      </div>
                    )}
                    <p className="text-[11px] text-slate-500">Logged on {formatDateShort(g.createdAt)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/AiAssistantPage.tsx ---
const ACADEMIC_SUGGESTIONS = [
  'Explain Raft consensus leader election step-by-step',
  'Why does Transformer self-attention divide by sqrt(d_k)?',
  'Compare B+ Tree indexing and PostgreSQL Row Level Security',
  'What study notes are available in the Digital Library?',
];

const CAMPUS_SUGGESTIONS = [
  'Where is the Central Library & what are its operating hours?',
  'Find Dr. Ananya Verma office hours and cabin location',
  'How do I submit a campus Wi-Fi or broken fan complaint?',
  'What are the upcoming hackathons and exam dates?',
];

export const AiAssistantPage: React.FC = () => {
  const { user, facilities, faculty, events, studyMaterials, aiMessages, setAiMessages } = useCampus();
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitQuery = async (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || loading) return;
    setError(null);

    setAiMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', content: cleaned, timestamp: new Date().toISOString() },
    ]);
    setPrompt('');
    setLoading(true);

    try {
      const response = await askCampusAssistant(
        cleaned,
        aiMessages.map((m) => ({ role: m.role, content: m.content })),
        { user, facilities, faculty, events, materials: studyMaterials }
      );
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode: response.mode,
          content: response.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process AI request.');
    } finally {
      setLoading(false);
    }
  };

  const clearConversation = () => {
    setAiMessages([
      {
        id: `clr-${Date.now()}`,
        role: 'assistant',
        mode: 'demo',
        timestamp: new Date().toISOString(),
        content: 'Conversation cleared. Ask any academic or campus question to begin!',
      },
    ]);
    setError(null);
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyanx-400">Intelligent Campus Copilot</p>
            <h1 className="font-display font-bold text-3xl text-white mt-1 flex items-center gap-2.5">
              <Bot className="w-7 h-7 text-cyanx-400" /> AI Campus Assistant
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Academic concept tutoring, facility locator, complaint help & faculty discovery — privacy-isolated with server-side AI routing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              <ShieldCheck className="w-3.5 h-3.5" /> Student Privacy Protected
            </span>
            <button type="button" onClick={clearConversation} className="btn-secondary py-2 px-3 text-xs">
              <Trash2 className="w-3.5 h-3.5" /> Clear Chat
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Prompt Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="glass-panel p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-cyanx-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Academic Queries
              </h2>
              <div className="space-y-1.5">
                {ACADEMIC_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => submitQuery(item)}
                    className="w-full text-left text-xs p-2.5 rounded-xl bg-[#080F20] border border-slate-800 text-slate-300 hover:border-cyanx-400/50 hover:text-white transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel p-4 space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-iris-400">Campus Queries</h2>
              <div className="space-y-1.5">
                {CAMPUS_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => submitQuery(item)}
                    className="w-full text-left text-xs p-2.5 rounded-xl bg-[#080F20] border border-slate-800 text-slate-300 hover:border-iris-400/50 hover:text-white transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chat Container */}
          <div className="lg:col-span-8 glass-panel-elevated flex flex-col h-[580px] overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between bg-[#0B1325]">
              <span className="text-xs font-medium text-slate-300">
                Calls <code className="text-cyanx-300">/api/ai/assistant</code> when server key is active; falls back cleanly to Demo AI Mode.
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-iris-500/20 text-iris-400 border border-iris-400/30">
                Secure Mode
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {aiMessages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#3B82F6] text-white rounded-br-sm'
                        : 'bg-[#101D38] border border-slate-700/70 text-slate-100 rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'assistant' && (
                    <span className="text-[10px] text-slate-500 mt-1 px-1">
                      {msg.mode === 'live'
                        ? 'Live Cloud AI Response'
                        : msg.mode === 'guard'
                          ? 'Privacy Guard Enforced'
                          : 'Demo AI Mode (No server LLM API key configured)'}
                    </span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-sm text-cyanx-300">
                  <Loader2 className="w-4 h-4 animate-spin" /> Generating answer...
                </div>
              )}
              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
                  {error}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuery(prompt);
              }}
              className="p-4 border-t border-slate-800 bg-[#0B1325] flex gap-2.5"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask about algorithms, study notes, faculty office hours, facilities, or exams..."
                className="input-field"
              />
              <button type="submit" disabled={loading || !prompt.trim()} className="btn-cyan px-5">
                <Send className="w-4 h-4" /> Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/AiNotesSummarizerPage.tsx ---
export const AiNotesSummarizerPage: React.FC = () => {
  const { studyMaterials } = useCampus();
  const location = useLocation();
  const incoming = location.state as { title?: string; content?: string } | null;

  const [title, setTitle] = useState(incoming?.title || 'Distributed Consensus & Raft Summary');
  const [content, setContent] = useState(
    incoming?.content ||
      studyMaterials[0]?.contentText ||
      'Paste lecture notes or upload a .txt / .md / .pdf document to extract concise exam revision bullets.'
  );
  const [result, setResult] = useState<NotesSummaryResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const summary = await summarizeStudyNotes(title, content);
      setResult(summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to summarize notes.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-iris-400">Study Productivity AI</p>
          <h1 className="font-display font-bold text-3xl text-white mt-1 flex items-center gap-2.5">
            <Sparkles className="w-7 h-7 text-cyanx-400" /> AI Notes Summarizer
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Upload a supported study document (.txt, .md, .csv, .pdf), choose from the Digital Library, or paste lecture notes to generate exam-ready summaries and practice questions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSummarize} className="lg:col-span-6 glass-panel p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-300">Load from Digital Library</label>
              <select
                onChange={(e) => {
                  const chosen = studyMaterials.find((m) => m.id === e.target.value);
                  if (chosen) {
                    setTitle(chosen.title);
                    setContent(`${chosen.description}\n\n${chosen.contentText}`);
                  }
                }}
                defaultValue=""
                className="input-field sm:w-64 py-1.5 text-xs"
              >
                <option value="" disabled>
                  Choose a library note...
                </option>
                {studyMaterials.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Document Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Upload Study Document (.txt, .md, .pdf)</label>
              <label className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#080F20] border border-dashed border-slate-700 hover:border-cyanx-400/50 cursor-pointer text-xs text-slate-300">
                <FileUp className="w-4 h-4 text-cyanx-400" />
                <span>Choose file to load into summarizer</span>
                <input
                  type="file"
                  accept=".txt,.md,.csv,.pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const parsed = await readTextOrPdfFile(file);
                    setTitle(file.name.replace(/\.[^.]+$/, ''));
                    setContent(parsed.text);
                  }}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Notes Content</label>
              <textarea
                rows={8}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="input-field"
                placeholder="Paste lecture notes or textbook excerpts (minimum 40 characters)..."
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">{error}</div>
            )}

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Summarizing Notes...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Generate Structured Summary
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-6 glass-panel-elevated p-6 space-y-5">
            {!result ? (
              <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center text-slate-400 space-y-2">
                <Sparkles className="w-8 h-8 text-cyanx-400/60" />
                <p className="text-sm font-medium text-slate-200">Ready to condense your study material</p>
                <p className="text-xs max-w-sm">
                  Click &ldquo;Generate Structured Summary&rdquo; to extract key concepts, revision bullets, and practice exam questions.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-lg text-white">{result.title}</h2>
                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-iris-500/20 text-iris-400 border border-iris-400/35">
                    {result.providerLabel}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800">
                  <p className="text-xs font-semibold text-cyanx-300 uppercase tracking-wider mb-1">Executive Overview</p>
                  <p className="text-sm text-slate-200 leading-relaxed">{result.executiveSummary}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Key Concepts</p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.keyConcepts.map((c) => (
                      <span key={c} className="text-xs px-2.5 py-1 rounded-full bg-cyanx-400/15 text-cyanx-300 border border-cyanx-400/30">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Revision Takeaways</p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200">
                    {result.bulletPoints.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-iris-400 uppercase tracking-wider">Practice Exam Questions</p>
                  <ol className="list-decimal list-inside space-y-1 text-xs text-slate-300">
                    {result.practiceQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ol>
                  <p className="text-xs text-amber-300 pt-1">Exam Tip: {result.examTip}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/public/DoubtSolverPage.tsx ---
export const DoubtSolverPage: React.FC = () => {
  const { user, subjects, faculty, doubts, createDoubt, routeDoubtToFaculty } = useCampus();

  const [subjectName, setSubjectName] = useState(subjects[0]?.name || 'Distributed Cloud Systems');
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [selectedFacultyId, setSelectedFacultyId] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | undefined>();
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const handleSubmitDoubt = async (e: React.FormEvent, withAi: boolean) => {
    e.preventDefault();
    if (!title.trim() || !question.trim()) return;
    setBusy(true);
    try {
      let aiExplanation: string | undefined;
      if (withAi) {
        const aiRes = await generateDoubtExplanation(subjectName, title, question, user);
        aiExplanation = aiRes.explanation;
      }
      await createDoubt({
        subjectName,
        title,
        question,
        facultyId: selectedFacultyId || undefined,
        attachmentName,
        attachmentDataUrl,
        aiExplanation,
      });
      setTitle('');
      setQuestion('');
      setAttachmentName(undefined);
      setAttachmentDataUrl(undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-iris-400">AI + Faculty Mentorship</p>
            <h1 className="font-display font-bold text-3xl text-white mt-1">Student Doubt Solver</h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Submit subject doubts with optional attachments, generate instant AI explanations, and route unresolved doubts directly to course faculty.
            </p>
          </div>
          {user?.role === 'faculty' && (
            <Link to="/faculty-portal/doubts" className="btn-primary text-xs sm:text-sm">
              Open Faculty Doubt Queue →
            </Link>
          )}
        </div>

        {!user ? (
          <div className="glass-panel-elevated p-8 text-center space-y-3">
            <HelpCircle className="w-10 h-10 text-cyanx-400 mx-auto" />
            <h2 className="font-display font-bold text-xl text-white">Sign in to Submit & Track Academic Doubts</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Doubt histories and attachments are scoped privately to your student profile and assigned course faculty.
            </p>
            <Link to="/login" className="btn-primary inline-flex">Login to Continue</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Submit Doubt Form */}
            <form onSubmit={(e) => handleSubmitDoubt(e, true)} className="lg:col-span-5 glass-panel p-6 space-y-4 h-fit">
              <h2 className="font-display font-bold text-lg text-white">Ask an Academic Doubt</h2>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Subject</label>
                <select value={subjectName} onChange={(e) => setSubjectName(e.target.value)} className="input-field">
                  {subjects.map((s) => (
                    <option key={s.id} value={s.name}>{s.code} — {s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Doubt Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Why does Raft require majority quorum?"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Detailed Question</label>
                <textarea
                  rows={4}
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Describe where you got stuck or paste code/equations..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Route to Faculty (Optional)</label>
                <select value={selectedFacultyId} onChange={(e) => setSelectedFacultyId(e.target.value)} className="input-field">
                  <option value="">AI Explanation First (Route later if needed)</option>
                  {faculty.map((f) => (
                    <option key={f.id} value={f.id}>{f.name} ({f.department})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#080F20] border border-dashed border-slate-700 text-xs text-slate-300 cursor-pointer hover:border-cyanx-400/50">
                  <Paperclip className="w-4 h-4 text-cyanx-400" />
                  <span>{attachmentName || 'Attach screenshot, code, or PDF (optional)'}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const parsed = await readTextOrPdfFile(file);
                      setAttachmentName(file.name);
                      setAttachmentDataUrl(parsed.dataUrl);
                    }}
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button type="submit" disabled={busy} className="btn-primary flex-1">
                  <Sparkles className="w-4 h-4" /> {busy ? 'Processing...' : 'Ask + AI Explanation'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmitDoubt(e as unknown as React.FormEvent, false)}
                  className="btn-secondary"
                >
                  <Send className="w-4 h-4" /> Send Only
                </button>
              </div>
            </form>

            {/* Previous Doubts & Responses */}
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display font-bold text-lg text-white">Your Doubt History ({doubts.length})</h2>
              {doubts.length === 0 ? (
                <div className="glass-panel p-8 text-center text-sm text-slate-400">
                  No doubts logged yet. Ask your first question on the left!
                </div>
              ) : (
                doubts.map((d) => (
                  <div key={d.id} className="glass-panel p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-cyanx-300">{d.subjectName}</span>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          d.status === 'Resolved'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                            : d.status === 'Sent to Faculty'
                              ? 'bg-iris-500/20 text-iris-400 border-iris-400/35'
                              : 'bg-cyanx-400/15 text-cyanx-300 border-cyanx-400/35'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-base text-white">{d.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1">{d.question}</p>
                      {d.attachmentName && (
                        <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                          <Paperclip className="w-3 h-3" /> Attachment: {d.attachmentName}
                        </p>
                      )}
                    </div>

                    {d.aiExplanation && (
                      <div className="p-3.5 rounded-xl bg-[#080F20] border border-cyanx-400/25 space-y-1">
                        <p className="text-[11px] font-semibold text-cyanx-300 flex items-center gap-1.5">
                          <Bot className="w-3.5 h-3.5" /> AI Explanation
                        </p>
                        <p className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">{d.aiExplanation}</p>
                      </div>
                    )}

                    {d.facultyResponse ? (
                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 space-y-1">
                        <p className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Official Faculty Response ({d.facultyName})
                        </p>
                        <p className="text-xs sm:text-sm text-slate-100">{d.facultyResponse}</p>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                        <span className="text-[11px] text-slate-400">
                          {d.facultyName ? `Assigned to ${d.facultyName}` : 'Not routed to faculty yet'} • {formatDateTime(d.createdAt)}
                        </span>
                        {!d.facultyId && user.role === 'student' && (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) routeDoubtToFaculty(d.id, e.target.value);
                            }}
                            className="input-field w-auto py-1 text-xs"
                          >
                            <option value="" disabled>Send to Faculty...</option>
                            {faculty.map((f) => (
                              <option key={f.id} value={f.id}>{f.name}</option>
                            ))}
                          </select>
                        )}
                        {d.facultyId && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-iris-400">
                            <UserCheck className="w-3.5 h-3.5" /> Awaiting Faculty Reply
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};
