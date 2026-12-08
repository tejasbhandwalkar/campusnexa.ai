import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Bell, BookOpen, Calendar, CheckCircle2, Clock, FileText, GraduationCap, HelpCircle, MessageSquarePlus, AlertCircle, BookCheck, CalendarDays, Camera, Send, Sparkles, ArrowLeft, MapPin, Plus, Search, UserCheck, CheckCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardLayout, ComplaintPriorityBadge, ComplaintStatusBadge } from '@/components/AppComponents';
import { useCampus } from '@/context/CampusContext';
import { computeStudentAcademicsSummary } from '@/services/analyticsService';
import { formatDateShort, timeAgo, compressImageFileToDataUrl, formatDateTime } from '@/utils/formatters';
import { suggestComplaintClassification } from '@/services/aiService';
import { type ComplaintCategory, type ComplaintPriority } from '@/types/campus';

// --- src/pages/student/StudentDashboardPage.tsx ---
export const StudentDashboardPage: React.FC = () => {
  const {
    user,
    marks,
    attendance,
    timetable,
    exams,
    assignments,
    notifications,
    complaints,
    studyMaterials,
    toggleAssignmentSubmission,
  } = useCampus();

  const summary = useMemo(() => computeStudentAcademicsSummary(marks, attendance), [marks, attendance]);

  if (!user) return null;

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const dailySchedule = timetable.filter((t) => t.dayOfWeek === todayName);
  const displaySchedule = dailySchedule.length > 0 ? dailySchedule : timetable.filter((t) => t.dayOfWeek === 'Monday');
  const scheduleLabel = dailySchedule.length > 0 ? `Today (${todayName})` : 'Monday Timetable';

  const unreadNotifs = notifications.filter((n) => !n.isRead);

  return (
    <DashboardLayout
      title={`Welcome, ${user.fullName}`}
      subtitle={`Student ID: ${user.studentRollNo || 'N/A'} • ${user.department} • Semester ${user.semester || 6}`}
    >
      <div className="space-y-6">
        {/* Top Student Profile & KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Student Profile & ID</p>
            <p className="font-display font-bold text-lg text-white mt-1">{user.studentRollNo || 'CNX-STUDENT'}</p>
            <p className="text-xs text-cyanx-300 mt-0.5">
              Sem {user.semester || 6} • Section {user.section || 'A'} • CGPA {user.cgpa?.toFixed(2) || '8.80'}
            </p>
          </div>

          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Average Subject Score</p>
            <p className="font-display font-bold text-2xl text-cyanx-300 mt-1">{summary.averagePercentage}%</p>
            <Link to="/student/academics" className="text-xs text-electric-400 hover:underline mt-1 inline-block">
              View Subject Marks →
            </Link>
          </div>

          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Attendance Percentage</p>
            <p
              className={`font-display font-bold text-2xl mt-1 ${
                summary.overallAttendancePct < 75 ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {summary.overallAttendancePct}%
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {summary.lowAttendanceSubjects.length > 0
                ? `${summary.lowAttendanceSubjects.length} subject(s) below 75%`
                : 'All subjects above 75%'}
            </p>
          </div>

          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Complaints & Alerts</p>
            <p className="font-display font-bold text-2xl text-white mt-1">{complaints.length} Tickets</p>
            <Link to="/student/complaints/new" className="text-xs text-cyanx-300 hover:underline mt-1 inline-block">
              + Report New Campus Issue
            </Link>
          </div>
        </div>

        {/* Performance Chart + Subject Marks Table */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-cyanx-400" /> Academic Performance & Attendance
              </h2>
              <Link to="/student/academics" className="text-xs text-cyanx-300 hover:underline">
                Full Portal →
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="subject" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px' }} />
                  <Bar dataKey="total" name="Marks (/100)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="attendance" name="Attendance (%)" fill="#6366F1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 glass-panel p-5 overflow-x-auto">
            <h2 className="font-display font-bold text-base text-white mb-3">Subject-Wise Marks (Private Record)</h2>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2">Subject</th>
                  <th className="pb-2">Int</th>
                  <th className="pb-2">Prac</th>
                  <th className="pb-2">Ext</th>
                  <th className="pb-2">Total</th>
                  <th className="pb-2">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {marks.map((m) => (
                  <tr key={m.id} className="text-slate-200">
                    <td className="py-2.5 pr-2">
                      <span className="font-semibold text-white">{m.subjectCode}</span>
                      <span className="block text-[11px] text-slate-400">{m.subjectName}</span>
                    </td>
                    <td className="py-2.5">{m.internalMarks}</td>
                    <td className="py-2.5">{m.practicalMarks}</td>
                    <td className="py-2.5">{m.externalMarks}</td>
                    <td className="py-2.5 font-semibold text-cyanx-300">
                      {m.internalMarks + m.practicalMarks + m.externalMarks}
                    </td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-xs font-bold">
                        {m.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Daily Timetable, Upcoming Exams, Assignments */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyanx-400" /> Daily Timetable ({scheduleLabel})
            </h2>
            {displaySchedule.map((slot) => (
              <div key={slot.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between text-cyanx-300 font-semibold">
                  <span>{slot.startTime} – {slot.endTime}</span>
                  <span>{slot.room}</span>
                </div>
                <p className="text-sm font-semibold text-white">{slot.subjectCode}: {slot.subjectName}</p>
                <p className="text-slate-400">{slot.facultyName} • {slot.sessionType}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-iris-400" /> Upcoming Examinations
            </h2>
            {exams.map((ex) => (
              <div key={ex.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-cyanx-300">{ex.subjectCode}</span>
                  <span className="text-amber-300 font-semibold">{formatDateShort(ex.date)}</span>
                </div>
                <p className="text-sm font-semibold text-white">{ex.subjectName}</p>
                <p className="text-slate-400">{ex.timeSlot} • {ex.hall}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" /> Active Assignments
            </h2>
            {assignments.map((asg) => {
              const done = asg.submittedByStudentIds.includes(user.id);
              return (
                <div key={asg.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="font-semibold text-cyanx-300">{asg.subjectCode}</span>
                    <span className="text-slate-400">Due {formatDateShort(asg.dueDate)}</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{asg.title}</p>
                  <button
                    type="button"
                    onClick={() => toggleAssignmentSubmission(asg.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                      done ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35' : 'bg-electric-600 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {done ? 'Submitted' : 'Mark Submitted'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Notifications, Recent Complaints, Recently Uploaded Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-cyanx-400" /> Notifications ({unreadNotifs.length} unread)
              </h2>
              <Link to="/student/notifications" className="text-xs text-cyanx-300 hover:underline">View All</Link>
            </div>
            {notifications.slice(0, 4).map((n) => (
              <Link
                key={n.id}
                to={n.linkPath}
                className={`block p-3 rounded-xl border text-xs transition-colors ${
                  n.isRead ? 'bg-[#080F20]/70 border-slate-800 text-slate-400' : 'bg-[#101D38] border-cyanx-400/35 text-slate-200'
                }`}
              >
                <p className="font-semibold text-white">{n.title}</p>
                <p className="mt-0.5 line-clamp-2">{n.message}</p>
                <span className="text-[10px] text-slate-500 mt-1 block">{timeAgo(n.createdAt)}</span>
              </Link>
            ))}
          </div>

          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> Recent Complaints
              </h2>
              <Link to="/student/complaints" className="text-xs text-cyanx-300 hover:underline">Manage</Link>
            </div>
            {complaints.slice(0, 3).map((c) => (
              <Link
                key={c.id}
                to={`/student/complaints/${c.id}`}
                className="block p-3 rounded-xl bg-[#080F20] border border-slate-800 hover:border-cyanx-400/40 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-cyanx-300">{c.ticketCode}</span>
                  <ComplaintStatusBadge status={c.status} />
                </div>
                <p className="text-xs font-semibold text-white line-clamp-1">{c.title}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{c.building}</span>
                  <ComplaintPriorityBadge priority={c.priority} />
                </div>
              </Link>
            ))}
          </div>

          <div className="glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-electric-400" /> Recently Uploaded Notes
              </h2>
              <Link to="/library" className="text-xs text-cyanx-300 hover:underline">Digital Library</Link>
            </div>
            {studyMaterials.slice(0, 3).map((m) => (
              <Link
                key={m.id}
                to="/library"
                className="block p-3 rounded-xl bg-[#080F20] border border-slate-800 hover:border-cyanx-400/40 text-xs space-y-1"
              >
                <span className="text-[11px] text-cyanx-300 font-medium">{m.subjectName}</span>
                <p className="text-sm font-semibold text-white line-clamp-1">{m.title}</p>
                <p className="text-slate-400">By {m.uploaderName} • Sem {m.semester}</p>
              </Link>
            ))}
            <div className="pt-1 flex gap-2">
              <Link to="/doubts" className="btn-secondary flex-1 py-2 text-xs">
                <HelpCircle className="w-3.5 h-3.5" /> Doubt Solver
              </Link>
              <Link to="/faculty" className="btn-secondary flex-1 py-2 text-xs">
                <MessageSquarePlus className="w-3.5 h-3.5" /> Rate Faculty
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/student/StudentAcademicsPage.tsx ---
const STUDENT_DAYS = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;

export const StudentAcademicsPage: React.FC = () => {
  const { user, marks, attendance, timetable, exams, assignments, toggleAssignmentSubmission } = useCampus();
  const [selectedDay, setSelectedDay] = useState<(typeof STUDENT_DAYS)[number]>('All');

  const summary = useMemo(() => computeStudentAcademicsSummary(marks, attendance), [marks, attendance]);
  const filteredTimetable = useMemo(
    () => (selectedDay === 'All' ? timetable : timetable.filter((t) => t.dayOfWeek === selectedDay)),
    [selectedDay, timetable]
  );

  if (!user) return null;

  return (
    <DashboardLayout
      title="Academics, Attendance & Timetable"
      subtitle={`Read-only private records for ${user.fullName} (${user.studentRollNo})`}
    >
      <div className="space-y-6">
        {summary.lowAttendanceSubjects.length > 0 && (
          <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-100">
              <strong>Low Attendance Warning (&lt; 75%):</strong>{' '}
              {summary.lowAttendanceSubjects.map((s) => `${s.subjectCode} (${s.percentage}%)`).join(', ')}.
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 glass-panel p-5 overflow-x-auto">
            <h2 className="font-display font-bold text-lg text-white mb-4">Subject-Wise & Semester Marks</h2>
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2">Subject</th>
                  <th className="pb-2">Internal (/30)</th>
                  <th className="pb-2">Practical (/20)</th>
                  <th className="pb-2">External (/50)</th>
                  <th className="pb-2">Total</th>
                  <th className="pb-2">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {marks.map((m) => (
                  <tr key={m.id} className="text-slate-200">
                    <td className="py-3 pr-2">
                      <span className="font-semibold text-white">{m.subjectCode}</span>
                      <span className="block text-xs text-slate-400">{m.subjectName}</span>
                    </td>
                    <td className="py-3">{m.internalMarks}</td>
                    <td className="py-3">{m.practicalMarks}</td>
                    <td className="py-3">{m.externalMarks}</td>
                    <td className="py-3 font-semibold text-cyanx-300">
                      {m.internalMarks + m.practicalMarks + m.externalMarks}/100
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-xs font-bold">
                        {m.grade}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 glass-panel p-5">
            <h2 className="font-display font-bold text-lg text-white mb-4">Performance Analytics</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.chartData}>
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

        {/* Attendance Breakdown + Assignments */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-white">Monthly & Subject Attendance</h2>
            {attendance.map((att) => {
              const pct = att.totalClasses > 0 ? Math.round((att.attendedClasses / att.totalClasses) * 100) : 100;
              return (
                <div key={att.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-white">{att.subjectCode} — {att.subjectName}</span>
                    <span className={pct < 75 ? 'text-amber-300 font-bold' : 'text-emerald-300 font-bold'}>
                      {pct}% ({att.attendedClasses}/{att.totalClasses})
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${pct < 75 ? 'bg-amber-400' : 'bg-cyanx-400'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-white">Assignments & Upcoming Exams</h2>
            {assignments.map((asg) => {
              const done = asg.submittedByStudentIds.includes(user.id);
              return (
                <div key={asg.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <span className="text-cyanx-300 font-semibold">{asg.subjectCode} • Due {formatDateShort(asg.dueDate)}</span>
                    <p className="text-sm font-semibold text-white mt-0.5">{asg.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAssignmentSubmission(asg.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 flex items-center gap-1 ${
                      done ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35' : 'bg-electric-600 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {done ? 'Submitted' : 'Submit'}
                  </button>
                </div>
              );
            })}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              {exams.map((ex) => (
                <div key={ex.id} className="flex items-center justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <BookCheck className="w-3.5 h-3.5 text-iris-400" /> {ex.subjectCode} ({ex.examType})
                  </span>
                  <span>{formatDateShort(ex.date)} • {ex.hall}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Timetable */}
        <div className="glass-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-cyanx-400" /> Weekly Timetable
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {STUDENT_DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`px-2.5 py-1 rounded-lg text-xs border ${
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredTimetable.map((t) => (
              <div key={t.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 flex justify-between text-xs">
                <div>
                  <span className="text-cyanx-300 font-semibold">{t.dayOfWeek} • <Clock className="w-3 h-3 inline" /> {t.startTime}–{t.endTime}</span>
                  <p className="text-sm font-semibold text-white mt-0.5">{t.subjectCode}: {t.subjectName}</p>
                  <p className="text-slate-400">{t.facultyName}</p>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded bg-iris-500/15 text-iris-400">{t.sessionType}</span>
                  <p className="text-slate-300 mt-1 font-medium">{t.room}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/student/StudentReportPage.tsx ---
const REPORT_CATEGORIES: ComplaintCategory[] = [
  'Broken fans',
  'Electricity problems',
  'Water leakage',
  'Washroom maintenance',
  'Classroom problems',
  'Laboratory equipment issues',
  'Wi-Fi problems',
  'Library issues',
  'Cleanliness problems',
  'Other campus-related issues',
];

const REPORT_PRIORITIES: ComplaintPriority[] = ['Low', 'Medium', 'High', 'Critical'];

export const StudentReportPage: React.FC = () => {
  const { structures, createComplaint, addToast } = useCampus();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('Broken fans');
  const [description, setDescription] = useState('');
  const [building, setBuilding] = useState(structures[0]?.name || 'Main Central Block');
  const [floor, setFloor] = useState('3rd Floor');
  const [roomNumber, setRoomNumber] = useState('Room 304');
  const [priority, setPriority] = useState<ComplaintPriority>('Medium');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>();
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleAiAssist = () => {
    const suggestion = suggestComplaintClassification(title, description);
    setCategory(suggestion.category);
    setPriority(suggestion.priority);
    setAiNote(suggestion.reason);
    addToast({ type: 'info', title: 'AI Triage Applied', message: `${suggestion.category} • ${suggestion.priority}` });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5 || description.trim().length < 10) {
      addToast({ type: 'error', title: 'Validation Error', message: 'Provide a clear title and description.' });
      return;
    }
    setBusy(true);
    try {
      const created = await createComplaint({
        title,
        category,
        description,
        building,
        floor,
        roomNumber,
        priority,
        photoUrl,
      });
      navigate(`/student/complaints/${created.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout
      title="Report Campus Issue"
      subtitle="Log electrical, Wi-Fi, plumbing, classroom, or lab maintenance issues with instant tracking"
    >
      <div className="max-w-3xl glass-panel-elevated p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl text-white">New Maintenance Ticket</h2>
            <p className="text-xs text-slate-400">
              Workflow: Submitted → Under Review → Assigned → In Progress → Resolved
            </p>
          </div>
          <button type="button" onClick={handleAiAssist} className="btn-secondary text-xs">
            <Sparkles className="w-3.5 h-3.5 text-cyanx-400" /> AI Auto-Classify & Priority
          </button>
        </div>

        {aiNote && (
          <div className="p-3 rounded-xl bg-cyanx-400/10 border border-cyanx-400/30 text-xs text-cyanx-200">
            <strong>AI Triage Suggestion:</strong> {aiNote}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Complaint Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ceiling fan not working or sparking in Room 304"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="input-field"
              >
                {REPORT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
                className="input-field"
              >
                {REPORT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Building</label>
              <select value={building} onChange={(e) => setBuilding(e.target.value)} className="input-field">
                {structures.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Floor</label>
              <input type="text" required value={floor} onChange={(e) => setFloor(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Room / Zone Number</label>
              <input
                type="text"
                required
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact problem, safety concern, and since when it has persisted..."
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Photo Upload (Optional)</label>
            <label className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#080F20] border border-dashed border-slate-700 hover:border-cyanx-400/50 cursor-pointer text-xs text-slate-300">
              <Camera className="w-4 h-4 text-cyanx-400" />
              <span>{photoUrl ? 'Photo attached (click to replace)' : 'Attach issue photo (compressed JPEG)'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const compressed = await compressImageFileToDataUrl(file);
                  setPhotoUrl(compressed);
                }}
              />
            </label>
            {photoUrl && (
              <img src={photoUrl} alt="Attached issue preview" className="mt-3 max-h-44 rounded-xl border border-slate-700" />
            )}
          </div>

          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            <Send className="w-4 h-4" /> {busy ? 'Submitting Ticket...' : 'Submit Campus Complaint'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/student/StudentComplaintPages.tsx ---
const LIFECYCLE = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'] as const;

export const StudentComplaintsPage: React.FC = () => {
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
        c.building.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [complaints, search, statusFilter]);

  return (
    <DashboardLayout title="My Campus Complaints" subtitle="Track ticket workflow and technician resolution updates">
      <div className="space-y-6">
        <div className="glass-panel p-4 flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket code, title, building..."
              className="input-field pl-10"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field sm:w-48">
            {['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <Link to="/student/complaints/new" className="btn-primary text-xs sm:text-sm shrink-0">
            <Plus className="w-4 h-4" /> New Complaint
          </Link>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel p-10 text-center text-sm text-slate-400">
            No complaints found matching your filters.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => (
              <Link
                key={c.id}
                to={`/student/complaints/${c.id}`}
                className="block glass-card-hover p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-cyanx-300">{c.ticketCode}</span>
                    <span className="text-xs text-slate-400">{c.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ComplaintPriorityBadge priority={c.priority} />
                    <ComplaintStatusBadge status={c.status} />
                  </div>
                </div>
                <h3 className="font-display font-bold text-base text-white">{c.title}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {c.building} • {c.floor} • {c.roomNumber} • Logged {formatDateShort(c.createdAt)}
                  {c.assignedStaffName ? ` • Assigned to ${c.assignedStaffName}` : ''}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export const StudentComplaintDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { complaints } = useCampus();
  const complaint = complaints.find((c) => c.id === id);

  if (!complaint) {
    return (
      <DashboardLayout title="Complaint Not Found">
        <div className="glass-panel p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">This ticket could not be found or belongs to another account.</p>
          <Link to="/student/complaints" className="btn-secondary inline-flex">Back to Complaints</Link>
        </div>
      </DashboardLayout>
    );
  }

  const currentIdx = LIFECYCLE.indexOf(complaint.status);

  return (
    <DashboardLayout title={`Ticket ${complaint.ticketCode}`} subtitle={complaint.title}>
      <div className="space-y-6 max-w-4xl">
        <Link to="/student/complaints" className="inline-flex items-center gap-1.5 text-xs text-cyanx-300 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Complaints
        </Link>

        <div className="glass-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Workflow Status</p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {LIFECYCLE.map((step, idx) => {
              const reached = idx <= currentIdx;
              return (
                <div
                  key={step}
                  className={`p-2.5 rounded-xl border text-center text-xs font-semibold ${
                    reached
                      ? 'bg-cyanx-400/15 border-cyanx-400/45 text-cyanx-300'
                      : 'bg-[#080F20] border-slate-800 text-slate-500'
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-panel p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-cyanx-300">{complaint.category}</span>
            <div className="flex gap-2">
              <ComplaintPriorityBadge priority={complaint.priority} />
              <ComplaintStatusBadge status={complaint.status} />
            </div>
          </div>
          <h2 className="font-display font-bold text-xl text-white">{complaint.title}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{complaint.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300 pt-2">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyanx-400" />
              {complaint.building} • {complaint.floor} • {complaint.roomNumber}
            </p>
            <p className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-iris-400" />
              Assigned Staff: {complaint.assignedStaffName || 'Pending Admin Assignment'}
            </p>
          </div>

          {complaint.photoUrl && (
            <img src={complaint.photoUrl} alt="Complaint attachment" className="max-h-60 rounded-xl border border-slate-700" />
          )}

          {complaint.resolutionNotes && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-xs sm:text-sm text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Resolution Summary:</strong> {complaint.resolutionNotes}
              </div>
            </div>
          )}
        </div>

        <div className="glass-panel p-6 space-y-4">
          <h3 className="font-display font-bold text-base text-white">Audit History &amp; Timeline</h3>
          <div className="space-y-3">
            {complaint.history.map((entry) => (
              <div key={entry.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-cyanx-300">{entry.status}</span>
                  <p className="text-sm text-slate-200 mt-0.5">{entry.note}</p>
                  <p className="text-[11px] text-slate-400">Updated by {entry.actorName}</p>
                </div>
                <span className="text-[11px] text-slate-500 shrink-0">{formatDateTime(entry.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/student/StudentNotificationsPage.tsx ---
export const StudentNotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useCampus();
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout
      title="Personalized Notifications"
      subtitle="Attendance alerts, assignment reminders, exam circulars, doubt replies & complaint updates"
    >
      <div className="max-w-4xl space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-400">{unread} unread notifications</p>
          {unread > 0 && (
            <button type="button" onClick={markAllNotificationsRead} className="btn-secondary py-1.5 px-3 text-xs">
              <CheckCheck className="w-3.5 h-3.5 text-cyanx-400" /> Mark All Read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="glass-panel p-10 text-center text-sm text-slate-400">
            You are completely caught up! No notifications right now.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`glass-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                !n.isRead ? 'border-cyanx-400/40 bg-[#101E39]/80' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-cyanx-400/15 border border-cyanx-400/35 flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-cyanx-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-cyanx-300">
                      {n.category}
                    </span>
                    <span className="text-[11px] text-slate-500">{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">{n.title}</p>
                  <p className="text-xs text-slate-300 mt-0.5">{n.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={n.linkPath}
                  onClick={() => markNotificationRead(n.id)}
                  className="btn-secondary py-1.5 px-3 text-xs"
                >
                  Open
                </Link>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs text-cyanx-300 hover:underline px-2"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
};
