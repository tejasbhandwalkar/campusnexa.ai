import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BellRing, BookOpen, CheckSquare, FileText, GraduationCap, HelpCircle, Star, Save, Plus, Trash2, CheckCircle2, Send, Clock, Wrench, ArrowLeft, MapPin, Search } from 'lucide-react';
import { DashboardLayout, ComplaintPriorityBadge, ComplaintStatusBadge } from '@/components/AppComponents';
import { useCampus } from '@/context/CampusContext';
import { computeFacultyRatingSummary } from '@/services/analyticsService';
import { formatDateShort, readTextOrPdfFile, formatDateTime } from '@/utils/formatters';
import { type LibraryCategory, type MaterialType, type Announcement, type ComplaintStatus } from '@/types/campus';

// --- src/pages/faculty/FacultyDashboardPage.tsx ---
export const FacultyDashboardPage: React.FC = () => {
  const { user, subjects, doubts, studyMaterials, attendance, announcements, publicFeedback } = useCampus();
  if (!user) return null;

  const pendingDoubts = doubts.filter((d) => d.status !== 'Resolved');
  const lowAttCount = attendance.filter((a) => a.totalClasses > 0 && a.attendedClasses / a.totalClasses < 0.75).length;
  const facultyId = user.facultyProfileId || 'fac-1';
  const myFeedback = publicFeedback.filter((fb) => fb.facultyId === facultyId);
  const myRating = computeFacultyRatingSummary(facultyId, publicFeedback);

  return (
    <DashboardLayout
      title={`Faculty Portal — ${user.fullName}`}
      subtitle={`${user.designation || 'Faculty Member'} • ${user.department}`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Assigned Subjects</p>
            <p className="font-display font-bold text-2xl text-cyanx-300 mt-1">{subjects.length}</p>
            <Link to="/faculty-portal/marks" className="text-xs text-electric-400 hover:underline mt-1 inline-block">
              Manage Marks →
            </Link>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Pending Student Doubts</p>
            <p className="font-display font-bold text-2xl text-iris-400 mt-1">{pendingDoubts.length}</p>
            <Link to="/faculty-portal/doubts" className="text-xs text-cyanx-300 hover:underline mt-1 inline-block">
              Answer Doubts →
            </Link>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Published Library Notes</p>
            <p className="font-display font-bold text-2xl text-white mt-1">{studyMaterials.length}</p>
            <Link to="/faculty-portal/notes" className="text-xs text-cyanx-300 hover:underline mt-1 inline-block">
              Upload New Notes →
            </Link>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Low Attendance Alerts (&lt;75%)</p>
            <p className="font-display font-bold text-2xl text-amber-300 mt-1">{lowAttCount}</p>
            <Link to="/faculty-portal/attendance" className="text-xs text-cyanx-300 hover:underline mt-1 inline-block">
              Update Attendance →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-5">
            <div className="glass-panel p-5 space-y-3">
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-cyanx-400" /> Assigned Courses &amp; Quick Tools
              </h2>
              <div className="space-y-2.5">
                {subjects.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-cyanx-300">
                        {sub.code} • Semester {sub.semester} • {sub.credits} Credits
                      </p>
                      <p className="text-sm font-bold text-white">{sub.name}</p>
                      <p className="text-xs text-slate-400">{sub.department}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/faculty-portal/attendance" className="btn-secondary py-1.5 px-3 text-xs">
                        <CheckSquare className="w-3.5 h-3.5" /> Attendance
                      </Link>
                      <Link to="/faculty-portal/marks" className="btn-primary py-1.5 px-3 text-xs">
                        <FileText className="w-3.5 h-3.5" /> Marks
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Student Feedback Panel */}
            <div className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Verified Student Feedback
                </h2>
                <span className="text-xs text-amber-300 font-semibold">
                  {myRating.reviewCount > 0
                    ? `${myRating.overallAverage.toFixed(1)} / 5 (${myRating.reviewCount} verified)`
                    : 'No ratings yet'}
                </span>
              </div>
              {myFeedback.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No moderated student feedback entries available yet for your courses.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {myFeedback.slice(0, 3).map((fb) => (
                    <div key={fb.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-cyanx-300 font-semibold">{fb.subjectName}</span>
                        <span className="text-amber-300 font-bold">{fb.overallExperience}/5</span>
                      </div>
                      <p className="text-slate-300">{fb.writtenFeedback}</p>
                      <p className="text-[11px] text-slate-500">
                        {fb.verifiedLabel} • {formatDateShort(fb.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-iris-400" /> Recent Student Doubts
                </h2>
                <Link to="/faculty-portal/doubts" className="text-xs text-cyanx-300 hover:underline">
                  Open Queue
                </Link>
              </div>
              {doubts.slice(0, 3).map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-cyanx-300 font-semibold">{d.subjectName}</span>
                    <span className={d.status === 'Resolved' ? 'text-emerald-300' : 'text-amber-300'}>{d.status}</span>
                  </div>
                  <p className="font-semibold text-white">{d.title}</p>
                  <p className="text-slate-400">From {d.studentName}</p>
                </div>
              ))}
            </div>

            <div className="glass-panel p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-cyanx-400" /> Class Announcements
                </h2>
                <Link to="/faculty-portal/announcements" className="text-xs text-cyanx-300 hover:underline">
                  Publish
                </Link>
              </div>
              {announcements.slice(0, 2).map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-xs">
                  <p className="font-semibold text-white">{a.title}</p>
                  <p className="text-slate-400 mt-0.5">{formatDateShort(a.createdAt)}</p>
                </div>
              ))}
              <Link to="/faculty-portal/notes" className="btn-secondary w-full py-2 text-xs">
                <BookOpen className="w-3.5 h-3.5" /> Manage Digital Library Uploads
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/faculty/FacultyAttendancePage.tsx ---
export const FacultyAttendancePage: React.FC = () => {
  const { attendance, updateAttendance } = useCampus();
  const [drafts, setDrafts] = useState<Record<string, { attendedClasses: number; totalClasses: number }>>({});

  const getVals = (a: (typeof attendance)[number]) =>
    drafts[a.id] || { attendedClasses: a.attendedClasses, totalClasses: a.totalClasses };

  return (
    <DashboardLayout
      title="Student Attendance Management"
      subtitle="Update attended & conducted classes; values below 75% automatically notify students"
    >
      <div className="glass-panel p-6 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="pb-3">Student ID</th>
              <th className="pb-3">Subject</th>
              <th className="pb-3">Period</th>
              <th className="pb-3">Attended</th>
              <th className="pb-3">Total Classes</th>
              <th className="pb-3">Percentage</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {attendance.map((att) => {
              const vals = getVals(att);
              const pct = vals.totalClasses > 0 ? Math.round((vals.attendedClasses / vals.totalClasses) * 100) : 100;
              return (
                <tr key={att.id} className="text-slate-200">
                  <td className="py-3 pr-3 font-mono text-xs text-slate-300">{att.studentId}</td>
                  <td className="py-3 pr-3">
                    <span className="font-semibold text-white">{att.subjectCode}</span>
                    <span className="block text-xs text-slate-400">{att.subjectName}</span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-400">{att.month}</td>
                  <td className="py-3 pr-2">
                    <input
                      type="number"
                      min={0}
                      max={vals.totalClasses}
                      value={vals.attendedClasses}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [att.id]: { ...vals, attendedClasses: Number(e.target.value) },
                        }))
                      }
                      className="input-field w-20 py-1.5 text-xs"
                    />
                  </td>
                  <td className="py-3 pr-2">
                    <input
                      type="number"
                      min={1}
                      value={vals.totalClasses}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [att.id]: { ...vals, totalClasses: Number(e.target.value) },
                        }))
                      }
                      className="input-field w-20 py-1.5 text-xs"
                    />
                  </td>
                  <td className="py-3 pr-3 font-bold">
                    <span className={pct < 75 ? 'text-amber-300' : 'text-emerald-300'}>{pct}%</span>
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => updateAttendance(att.id, vals)}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      <Save className="w-3.5 h-3.5" /> Save
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/faculty/FacultyMarksPage.tsx ---
export const FacultyMarksPage: React.FC = () => {
  const { marks, updateMark } = useCampus();
  const [drafts, setDrafts] = useState<Record<string, { internalMarks: number; practicalMarks: number; externalMarks: number }>>({});

  const getVals = (m: (typeof marks)[number]) =>
    drafts[m.id] || {
      internalMarks: m.internalMarks,
      practicalMarks: m.practicalMarks,
      externalMarks: m.externalMarks,
    };

  return (
    <DashboardLayout
      title="Marks Management"
      subtitle="Update official internal, practical, and semester marks (students receive read-only updates)"
    >
      <div className="glass-panel p-6 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="pb-3">Student</th>
              <th className="pb-3">Subject</th>
              <th className="pb-3">Internal (/30)</th>
              <th className="pb-3">Practical (/20)</th>
              <th className="pb-3">External (/50)</th>
              <th className="pb-3">Total / Grade</th>
              <th className="pb-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {marks.map((m) => {
              const vals = getVals(m);
              const total = vals.internalMarks + vals.practicalMarks + vals.externalMarks;
              return (
                <tr key={m.id} className="text-slate-200">
                  <td className="py-3 pr-3">
                    <span className="font-semibold text-white">{m.studentName || m.studentId}</span>
                    <span className="block text-xs font-mono text-slate-400">{m.studentRollNo}</span>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="font-semibold text-cyanx-300">{m.subjectCode}</span>
                    <span className="block text-xs text-slate-400">{m.subjectName}</span>
                  </td>
                  <td className="py-3 pr-2">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={vals.internalMarks}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [m.id]: { ...vals, internalMarks: Number(e.target.value) },
                        }))
                      }
                      className="input-field w-20 py-1.5 text-xs"
                    />
                  </td>
                  <td className="py-3 pr-2">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={vals.practicalMarks}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [m.id]: { ...vals, practicalMarks: Number(e.target.value) },
                        }))
                      }
                      className="input-field w-20 py-1.5 text-xs"
                    />
                  </td>
                  <td className="py-3 pr-2">
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={vals.externalMarks}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [m.id]: { ...vals, externalMarks: Number(e.target.value) },
                        }))
                      }
                      className="input-field w-20 py-1.5 text-xs"
                    />
                  </td>
                  <td className="py-3 pr-3 font-semibold text-cyanx-300">
                    {total}/100 ({m.grade})
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => updateMark(m.id, vals)}
                      className="btn-primary py-1.5 px-3 text-xs"
                    >
                      <Save className="w-3.5 h-3.5" /> Save
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/faculty/FacultyNotesPage.tsx ---
const FAC_NOTE_CATEGORIES: LibraryCategory[] = [
  'First Year Engineering',
  'Computer Science',
  'Artificial Intelligence and Machine Learning',
  'Electronics',
  'Mathematics',
  'Physics',
  'Programming',
  'Other departments',
];

const FAC_NOTE_TYPES: MaterialType[] = [
  'Subject-wise notes',
  'Unit-wise notes',
  'PDF documents',
  'Previous year question papers',
  'Practical manuals',
  'Assignments',
  'Reference materials',
];

export const FacultyNotesPage: React.FC = () => {
  const { studyMaterials, uploadStudyMaterial, deleteStudyMaterial } = useCampus();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LibraryCategory>('Computer Science');
  const [materialType, setMaterialType] = useState<MaterialType>('Unit-wise notes');
  const [subjectName, setSubjectName] = useState('Distributed Cloud Systems');
  const [semester, setSemester] = useState(6);
  const [unitLabel, setUnitLabel] = useState('Unit 3');
  const [description, setDescription] = useState('');
  const [contentText, setContentText] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>();
  const [fileName, setFileName] = useState<string | undefined>();

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    await uploadStudyMaterial({
      title,
      category,
      materialType,
      subjectName,
      semester,
      unitLabel,
      description,
      contentText,
      fileDataUrl,
      fileName,
    });
    setTitle('');
    setDescription('');
    setContentText('');
    setFileDataUrl(undefined);
    setFileName(undefined);
  };

  return (
    <DashboardLayout title="Study Notes & Library Uploads" subtitle="Publish unit notes, lab manuals, and PYQs to the Digital Library">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleUpload} className="lg:col-span-5 glass-panel p-6 space-y-3.5 h-fit">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyanx-400" /> Upload Study Material
          </h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g. Unit 3: Consensus Proofs)"
            className="input-field"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value as LibraryCategory)} className="input-field">
            {FAC_NOTE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select value={materialType} onChange={(e) => setMaterialType(e.target.value as MaterialType)} className="input-field">
            {FAC_NOTE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              placeholder="Subject"
              className="input-field col-span-2"
            />
            <select value={semester} onChange={(e) => setSemester(Number(e.target.value))} className="input-field">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Sem {s}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            value={unitLabel}
            onChange={(e) => setUnitLabel(e.target.value)}
            placeholder="Unit Label"
            className="input-field"
          />
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Summary description"
            className="input-field"
          />
          <textarea
            rows={4}
            required
            value={contentText}
            onChange={(e) => setContentText(e.target.value)}
            placeholder="Structured note content or upload file below..."
            className="input-field"
          />
          <input
            type="file"
            accept=".pdf,.txt,.md"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const parsed = await readTextOrPdfFile(file);
              setFileName(file.name);
              setFileDataUrl(parsed.dataUrl);
              if (!contentText) setContentText(parsed.text);
            }}
            className="text-xs text-slate-300"
          />
          <button type="submit" className="btn-primary w-full">Publish to Digital Library</button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyanx-400" /> Published Resources ({studyMaterials.length})
          </h2>
          {studyMaterials.map((m) => (
            <div key={m.id} className="glass-panel p-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-cyanx-300 font-semibold">
                  {m.subjectName} • {m.materialType} • Sem {m.semester}
                </p>
                <p className="text-sm font-bold text-white mt-0.5">{m.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  By {m.uploaderName} • {m.downloads} downloads • {formatDateShort(m.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteStudyMaterial(m.id)}
                className="btn-danger py-1.5 px-2.5 text-xs shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/faculty/FacultyDoubtsPage.tsx ---
export const FacultyDoubtsPage: React.FC = () => {
  const { doubts, respondToDoubt } = useCampus();
  const [replies, setReplies] = useState<Record<string, string>>({});

  return (
    <DashboardLayout
      title="Student Doubt Responses"
      subtitle="Review student questions, inspect AI explanations, and send official faculty clarifications"
    >
      <div className="space-y-4 max-w-4xl">
        {doubts.length === 0 ? (
          <div className="glass-panel p-10 text-center text-sm text-slate-400">No student doubts in queue.</div>
        ) : (
          doubts.map((d) => (
            <div key={d.id} className="glass-panel p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-cyanx-300 font-semibold">
                  {d.subjectName} • Asked by {d.studentName}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-semibold border ${
                    d.status === 'Resolved'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                  }`}
                >
                  {d.status}
                </span>
              </div>

              <div>
                <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-iris-400" /> {d.title}
                </h2>
                <p className="text-sm text-slate-300 mt-1">{d.question}</p>
                <p className="text-[11px] text-slate-500 mt-1">{formatDateTime(d.createdAt)}</p>
              </div>

              {d.aiExplanation && (
                <div className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-xs text-slate-300">
                  <strong className="text-cyanx-300">AI Draft Explanation:</strong> {d.aiExplanation}
                </div>
              )}

              {d.facultyResponse ? (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs sm:text-sm text-emerald-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Your Response:</strong> {d.facultyResponse}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <input
                    type="text"
                    value={replies[d.id] || ''}
                    onChange={(e) => setReplies((prev) => ({ ...prev, [d.id]: e.target.value }))}
                    placeholder="Write official faculty response for this student..."
                    className="input-field"
                  />
                  <button
                    type="button"
                    disabled={!(replies[d.id] || '').trim()}
                    onClick={async () => {
                      await respondToDoubt(d.id, replies[d.id]);
                      setReplies((prev) => ({ ...prev, [d.id]: '' }));
                    }}
                    className="btn-primary shrink-0"
                  >
                    <Send className="w-4 h-4" /> Send Reply
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/faculty/FacultyAnnouncementsPage.tsx ---
export const FacultyAnnouncementsPage: React.FC = () => {
  const { announcements, saveAnnouncement } = useCampus();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Announcement['category']>('Academic');
  const [content, setContent] = useState('');

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveAnnouncement({ title, category, content, isPinned: false });
    setTitle('');
    setContent('');
  };

  return (
    <DashboardLayout title="Faculty Announcements" subtitle="Publish assignment, lab, or examination updates directly to students">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handlePublish} className="lg:col-span-5 glass-panel p-6 space-y-4 h-fit">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyanx-400" /> Post Academic Notice
          </h2>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement Title"
            className="input-field"
          />
          <select value={category} onChange={(e) => setCategory(e.target.value as Announcement['category'])} className="input-field">
            {['Academic', 'Examination', 'General'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Announcement details..."
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">Publish Notice</button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {announcements.map((a) => (
            <div key={a.id} className="glass-panel p-4 flex gap-3">
              <BellRing className="w-5 h-5 text-cyanx-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-cyanx-300 font-semibold">{a.category} • {formatDateShort(a.createdAt)}</p>
                <p className="text-sm font-bold text-white">{a.title}</p>
                <p className="text-xs text-slate-300 mt-1">{a.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/staff/StaffDashboardPage.tsx ---
export const StaffDashboardPage: React.FC = () => {
  const { user, complaints } = useCampus();
  if (!user) return null;

  const assigned = complaints.filter((c) => c.status === 'Assigned');
  const inProgress = complaints.filter((c) => c.status === 'In Progress');
  const resolved = complaints.filter((c) => c.status === 'Resolved');
  const urgent = complaints.filter((c) => c.status !== 'Resolved' && (c.priority === 'Critical' || c.priority === 'High'));

  return (
    <DashboardLayout
      title={`Maintenance Desk — ${user.fullName}`}
      subtitle={user.staffSpecialty || user.department}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Assigned Queue</p>
            <p className="font-display font-bold text-2xl text-blue-300 mt-1">{assigned.length}</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">In Progress</p>
            <p className="font-display font-bold text-2xl text-cyanx-300 mt-1">{inProgress.length}</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">High / Critical Priority</p>
            <p className="font-display font-bold text-2xl text-amber-300 mt-1">{urgent.length}</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Completed Resolutions</p>
            <p className="font-display font-bold text-2xl text-emerald-300 mt-1">{resolved.length}</p>
          </div>
        </div>

        <div className="glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Wrench className="w-5 h-5 text-cyanx-400" /> Assigned Maintenance Tasks
            </h2>
            <Link to="/staff/tasks" className="text-xs text-cyanx-300 hover:underline">Full Task Board →</Link>
          </div>

          {complaints.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">
              No tasks currently assigned to you.
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((task) => (
                <Link
                  key={task.id}
                  to={`/staff/tasks/${task.id}`}
                  className="block p-4 rounded-xl bg-[#080F20] border border-slate-800 hover:border-cyanx-400/45 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-xs font-bold text-cyanx-300">{task.ticketCode} • {task.category}</span>
                    <div className="flex gap-2">
                      <ComplaintPriorityBadge priority={task.priority} />
                      <ComplaintStatusBadge status={task.status} />
                    </div>
                  </div>
                  <h3 className="font-display font-semibold text-base text-white">{task.title}</h3>
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyanx-400" /> {task.building} • {task.floor} • {task.roomNumber}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Updated {formatDateShort(task.updatedAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/staff/StaffTaskPages.tsx ---
export const StaffTasksPage: React.FC = () => {
  const { complaints } = useCampus();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      const sOk = statusFilter === 'All' || c.status === statusFilter;
      const qOk =
        !q ||
        c.ticketCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.building.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [complaints, search, statusFilter]);

  return (
    <DashboardLayout title="Assigned Maintenance Queue" subtitle="Inspect task locations, priority, and update repair status">
      <div className="space-y-5">
        <div className="glass-panel p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket code, building, or issue..."
              className="input-field pl-10"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field sm:w-48">
            {['All', 'Assigned', 'In Progress', 'Resolved'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="glass-panel p-10 text-center text-sm text-slate-400">No tasks match your filter.</div>
          ) : (
            filtered.map((task) => (
              <Link key={task.id} to={`/staff/tasks/${task.id}`} className="block glass-card-hover p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-cyanx-300">{task.ticketCode} • {task.category}</span>
                  <div className="flex gap-2">
                    <ComplaintPriorityBadge priority={task.priority} />
                    <ComplaintStatusBadge status={task.status} />
                  </div>
                </div>
                <h3 className="font-display font-bold text-base text-white">{task.title}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {task.building} • {task.floor} • {task.roomNumber} • Reporter: {task.reporterName}
                </p>
              </Link>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const StaffTaskDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { complaints, updateComplaint } = useCampus();
  const task = complaints.find((c) => c.id === id);

  const [status, setStatus] = useState<ComplaintStatus>(task?.status || 'In Progress');
  const [note, setNote] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState(task?.resolutionNotes || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (task) {
      setStatus(task.status);
      setResolutionNotes(task.resolutionNotes || '');
    }
  }, [task?.id, task?.status]);

  if (!task) {
    return (
      <DashboardLayout title="Task Not Found">
        <div className="glass-panel p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">Task not found or not assigned to your maintenance account.</p>
          <Link to="/staff/tasks" className="btn-secondary inline-flex">Back to Tasks</Link>
        </div>
      </DashboardLayout>
    );
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateComplaint(task.id, {
        status,
        note: note || `Maintenance status updated to ${status}`,
        resolutionNotes: status === 'Resolved' ? resolutionNotes || note : undefined,
      });
      setNote('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title={`Work Order ${task.ticketCode}`} subtitle={task.title}>
      <div className="max-w-4xl space-y-6">
        <Link to="/staff/tasks" className="inline-flex items-center gap-1.5 text-xs text-cyanx-300 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Assigned Tasks
        </Link>

        <div className="glass-panel p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-cyanx-300 font-semibold">{task.category}</span>
            <div className="flex gap-2">
              <ComplaintPriorityBadge priority={task.priority} />
              <ComplaintStatusBadge status={task.status} />
            </div>
          </div>
          <h2 className="font-display font-bold text-xl text-white">{task.title}</h2>
          <p className="text-sm text-slate-300">{task.description}</p>
          <p className="text-xs text-slate-300 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-cyanx-400" />
            {task.building} • {task.floor} • {task.roomNumber} (Reported by {task.reporterName})
          </p>
          {task.photoUrl && (
            <img src={task.photoUrl} alt="Reported issue" className="max-h-56 rounded-xl border border-slate-700" />
          )}
        </div>

        <form onSubmit={handleUpdate} className="glass-panel-elevated p-6 space-y-4">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyanx-400" /> Update Task Status &amp; Resolution Notes
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Progress Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)} className="input-field">
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Work Log Note</label>
              <input
                type="text"
                required
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Inspected wiring, ordered replacement part..."
                className="input-field"
              />
            </div>
          </div>

          {status === 'Resolved' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Final Resolution Summary (Visible to Student &amp; Admin)</label>
              <textarea
                rows={3}
                required
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Describe parts replaced, verification tests performed, and closure status..."
                className="input-field"
              />
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary">
            <CheckCircle2 className="w-4 h-4" /> {busy ? 'Saving Update...' : 'Save Status Update & Notify Student'}
          </button>
        </form>

        <div className="glass-panel p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-white">Task History</h3>
          {task.history.map((h) => (
            <div key={h.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 flex justify-between text-xs">
              <div>
                <span className="text-cyanx-300 font-semibold">{h.status}</span> — <span className="text-slate-200">{h.note}</span>
                <p className="text-slate-500 mt-0.5">{h.actorName}</p>
              </div>
              <span className="text-slate-500">{formatDateTime(h.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
