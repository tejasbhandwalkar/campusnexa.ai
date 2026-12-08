import React, { useMemo, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, BarChart3, Building2, CheckCircle2, Compass, GraduationCap, ShieldAlert, Users, ArrowLeft, Download, MapPin, Search, UserPlus, Layers, ShieldCheck, ShieldOff, Edit3, Plus, X, Save, Trash2, Calendar, EyeOff, Flag } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell, Pie, PieChart } from 'recharts';
import { DashboardLayout, ComplaintPriorityBadge, ComplaintStatusBadge, RoleBadge } from '@/components/AppComponents';
import { useCampus } from '@/context/CampusContext';
import { buildComplaintCategoryMetrics, computeCampusHealthScore, buildFacultyTopHighlights } from '@/services/analyticsService';
import { type ComplaintStatus, type Facility, type FacilityCategory, type Announcement, type CampusEvent, type Grievance } from '@/types/campus';
import { formatDateShort, formatDateTime } from '@/utils/formatters';
import { HeroCampusCanvas, CampusFallback2D } from '@/three/CampusCanvas';
import { CAMERA_PRESETS, type CameraPresetKey } from '@/three/CampusScene3D';

// --- src/pages/admin/AdminDashboardPage.tsx ---
export const AdminDashboardPage: React.FC = () => {
  const {
    departments,
    complaints,
    faculty,
    facilities,
    grievances,
    allFeedbackAdmin,
  } = useCampus();

  const totalStudents = useMemo(
    () => departments.reduce((acc, d) => acc + d.studentCount, 0),
    [departments]
  );
  const totalFaculty = useMemo(
    () => Math.max(faculty.length, departments.reduce((acc, d) => acc + d.facultyCount, 0)),
    [departments, faculty.length]
  );
  const pendingComplaints = complaints.filter((c) => c.status !== 'Resolved');
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved');
  const healthScore = useMemo(() => computeCampusHealthScore(complaints), [complaints]);
  const categoryData = useMemo(() => buildComplaintCategoryMetrics(complaints), [complaints]);

  const openGrievances = grievances.filter((g) => g.status !== 'Resolved').length;
  const flaggedReviews = allFeedbackAdmin.filter((f) => f.moderationStatus === 'Flagged').length;

  return (
    <DashboardLayout
      title="Admin Command Center"
      subtitle="Campus-wide governance across students, faculty, maintenance, facilities, and analytics"
    >
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Total Students</p>
            <p className="font-display font-bold text-2xl text-white mt-1">{totalStudents.toLocaleString()}</p>
            <p className="text-xs text-cyanx-300 mt-0.5">{departments.length} Departments</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Total Faculty</p>
            <p className="font-display font-bold text-2xl text-iris-400 mt-1">{totalFaculty}</p>
            <Link to="/admin/users" className="text-xs text-cyanx-300 hover:underline mt-0.5 inline-block">
              Manage Users →
            </Link>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Total Complaints</p>
            <p className="font-display font-bold text-2xl text-white mt-1">{complaints.length}</p>
            <p className="text-xs text-slate-400 mt-0.5">Campus Health: {healthScore}/100</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Pending Complaints</p>
            <p className="font-display font-bold text-2xl text-amber-300 mt-1">{pendingComplaints.length}</p>
            <Link to="/admin/complaints" className="text-xs text-cyanx-300 hover:underline mt-0.5 inline-block">
              Assign Staff →
            </Link>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Resolved Complaints</p>
            <p className="font-display font-bold text-2xl text-emerald-300 mt-1">{resolvedComplaints.length}</p>
            <p className="text-xs text-slate-400 mt-0.5">{facilities.length} Active Facilities</p>
          </div>
        </div>

        {/* Analytics Chart + Triage Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 glass-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyanx-400" /> Complaints by Category
              </h2>
              <Link to="/admin/analytics" className="text-xs text-cyanx-300 hover:underline">Full Reports →</Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px' }} />
                  <Bar dataKey="count" name="Tickets" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" /> Active Triage Queue
              </h2>
              <Link to="/admin/complaints" className="text-xs text-cyanx-300 hover:underline">View All</Link>
            </div>
            {pendingComplaints.slice(0, 4).map((c) => (
              <Link
                key={c.id}
                to={`/admin/complaints/${c.id}`}
                className="block p-3.5 rounded-xl bg-[#080F20] border border-slate-800 hover:border-cyanx-400/45 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs text-cyanx-300 font-bold">{c.ticketCode}</span>
                  <div className="flex gap-1.5">
                    <ComplaintPriorityBadge priority={c.priority} />
                    <ComplaintStatusBadge status={c.status} />
                  </div>
                </div>
                <p className="text-sm font-semibold text-white line-clamp-1">{c.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {c.building} • {c.assignedStaffName ? `Assigned: ${c.assignedStaffName}` : 'Unassigned — Action needed'}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Governance Shortcut Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/admin/campus" className="glass-card-hover p-5 space-y-2">
            <Compass className="w-6 h-6 text-cyanx-400" />
            <h3 className="font-display font-bold text-base text-white">3D Building Digital Twin</h3>
            <p className="text-xs text-slate-400">Monitor building wings &amp; open tickets spatially.</p>
          </Link>
          <Link to="/admin/facilities" className="glass-card-hover p-5 space-y-2">
            <Building2 className="w-6 h-6 text-electric-400" />
            <h3 className="font-display font-bold text-base text-white">Facility Management</h3>
            <p className="text-xs text-slate-400">Edit operating hours, contacts & maintenance alerts.</p>
          </Link>
          <Link to="/admin/grievances" className="glass-card-hover p-5 space-y-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            <h3 className="font-display font-bold text-base text-white">Grievance Desk ({openGrievances} open)</h3>
            <p className="text-xs text-slate-400">Respond confidentially to student grievances.</p>
          </Link>
          <Link to="/admin/moderation" className="glass-card-hover p-5 space-y-2">
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            <h3 className="font-display font-bold text-base text-white">Feedback Moderation ({flaggedReviews})</h3>
            <p className="text-xs text-slate-400">Approve or hide flagged faculty review entries.</p>
          </Link>
          <Link to="/admin/academics" className="glass-card-hover p-5 space-y-2">
            <GraduationCap className="w-6 h-6 text-cyanx-300" />
            <h3 className="font-display font-bold text-base text-white">Academic Management</h3>
            <p className="text-xs text-slate-400">Oversee department subjects, marks & attendance.</p>
          </Link>
          <Link to="/admin/users" className="glass-card-hover p-5 space-y-2">
            <Users className="w-6 h-6 text-iris-400" />
            <h3 className="font-display font-bold text-base text-white">User & Staff Directory</h3>
            <p className="text-xs text-slate-400">Manage Student, Faculty & Maintenance accounts.</p>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminComplaintPages.tsx ---
export const AdminComplaintsPage: React.FC = () => {
  const { complaints } = useCampus();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'priority'>('newest');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = complaints.filter((c) => {
      const sOk = statusFilter === 'All' || c.status === statusFilter;
      const pOk = priorityFilter === 'All' || c.priority === priorityFilter;
      const qOk =
        !q ||
        c.ticketCode.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.building.toLowerCase().includes(q) ||
        c.reporterName.toLowerCase().includes(q);
      return sOk && pOk && qOk;
    });

    if (sortBy === 'priority') {
      const weight = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      return [...list].sort((a, b) => weight[b.priority] - weight[a.priority]);
    }
    return [...list].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [complaints, search, statusFilter, priorityFilter, sortBy]);

  const exportCsv = () => {
    const headers = ['Ticket', 'Title', 'Category', 'Building', 'Room', 'Priority', 'Status', 'Assigned Staff', 'Created'];
    const rows = filtered.map((c) => [
      c.ticketCode,
      `"${c.title.replace(/"/g, '""')}"`,
      `"${c.category}"`,
      `"${c.building}"`,
      `"${c.roomNumber}"`,
      c.priority,
      c.status,
      `"${c.assignedStaffName || 'Unassigned'}"`,
      c.createdAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campus360-complaints-report.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout title="Complaints Triage & Dispatch" subtitle="Assign maintenance staff, filter by severity, and export reports">
      <div className="space-y-5">
        <div className="glass-panel p-4 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, title, building, reporter..."
              className="input-field pl-10"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field lg:w-40">
            {['All', 'Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="input-field lg:w-36">
            {['All', 'Critical', 'High', 'Medium', 'Low'].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'newest' | 'priority')} className="input-field lg:w-40">
            <option value="newest">Sort: Newest</option>
            <option value="priority">Sort: Priority</option>
          </select>
          <button type="button" onClick={exportCsv} className="btn-secondary text-xs shrink-0">
            <Download className="w-4 h-4 text-cyanx-400" /> Export CSV
          </button>
        </div>

        <div className="glass-panel overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="p-4">Ticket</th>
                <th className="p-4">Issue &amp; Location</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4">Assigned Staff</th>
                <th className="p-4">Logged</th>
                <th className="p-4">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="p-4 font-mono text-xs text-cyanx-300 font-bold">{c.ticketCode}</td>
                  <td className="p-4">
                    <p className="font-semibold text-white">{c.title}</p>
                    <p className="text-xs text-slate-400">{c.building} • {c.roomNumber}</p>
                  </td>
                  <td className="p-4"><ComplaintPriorityBadge priority={c.priority} /></td>
                  <td className="p-4"><ComplaintStatusBadge status={c.status} /></td>
                  <td className="p-4 text-xs text-slate-300">{c.assignedStaffName || 'Unassigned'}</td>
                  <td className="p-4 text-xs text-slate-400">{formatDateShort(c.createdAt)}</td>
                  <td className="p-4">
                    <Link to={`/admin/complaints/${c.id}`} className="btn-primary py-1.5 px-3 text-xs">
                      Triage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const AdminComplaintDetailsPage: React.FC = () => {
  const { id } = useParams();
  const { complaints, users, updateComplaint } = useCampus();
  const complaint = complaints.find((c) => c.id === id);
  const staffMembers = users.filter((u) => u.role === 'staff');

  const [status, setStatus] = useState<ComplaintStatus>(complaint?.status || 'Assigned');
  const [assignedStaffId, setAssignedStaffId] = useState(complaint?.assignedStaffId || staffMembers[0]?.id || '');
  const [note, setNote] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState(complaint?.resolutionNotes || '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setAssignedStaffId(complaint.assignedStaffId || staffMembers[0]?.id || '');
      setResolutionNotes(complaint.resolutionNotes || '');
    }
  }, [complaint?.id, complaint?.status, complaint?.assignedStaffId]);

  if (!complaint) {
    return (
      <DashboardLayout title="Complaint Not Found">
        <Link to="/admin/complaints" className="btn-secondary inline-flex">Back to Complaints</Link>
      </DashboardLayout>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateComplaint(complaint.id, {
        status,
        assignedStaffId: assignedStaffId || undefined,
        note: note || `Admin updated status to ${status}`,
        resolutionNotes: status === 'Resolved' ? resolutionNotes : undefined,
      });
      setNote('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout title={`Admin Triage: ${complaint.ticketCode}`} subtitle={complaint.title}>
      <div className="max-w-4xl space-y-6">
        <Link to="/admin/complaints" className="inline-flex items-center gap-1.5 text-xs text-cyanx-300 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Complaints Triage
        </Link>

        <div className="glass-panel p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-cyanx-300">{complaint.category}</span>
            <div className="flex gap-2">
              <ComplaintPriorityBadge priority={complaint.priority} />
              <ComplaintStatusBadge status={complaint.status} />
            </div>
          </div>
          <h2 className="font-display font-bold text-xl text-white">{complaint.title}</h2>
          <p className="text-sm text-slate-300">{complaint.description}</p>
          <p className="text-xs text-slate-400 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-cyanx-400" />
            {complaint.building} • {complaint.floor} • {complaint.roomNumber} • Submitted by {complaint.reporterName}
          </p>
          {complaint.photoUrl && (
            <img src={complaint.photoUrl} alt="Evidence" className="max-h-56 rounded-xl border border-slate-700" />
          )}
        </div>

        <form onSubmit={handleSave} className="glass-panel-elevated p-6 space-y-4">
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-cyanx-400" /> Assign Staff &amp; Transition Workflow
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Workflow Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)} className="input-field">
                {['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Assign Maintenance Staff</label>
              <select value={assignedStaffId} onChange={(e) => setAssignedStaffId(e.target.value)} className="input-field">
                <option value="">Unassigned</option>
                {staffMembers.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.fullName} ({staff.staffSpecialty || staff.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Dispatch / Triage Note</label>
            <input
              type="text"
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Dispatched electrical crew with replacement capacitor..."
              className="input-field"
            />
          </div>

          {status === 'Resolved' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Resolution Note</label>
              <textarea
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                className="input-field"
                placeholder="Closure verification summary..."
              />
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary">
            <CheckCircle2 className="w-4 h-4" /> {busy ? 'Saving...' : 'Update Workflow & Notify'}
          </button>
        </form>

        <div className="glass-panel p-5 space-y-3">
          <h3 className="font-display font-bold text-base text-white">Workflow Audit History</h3>
          {complaint.history.map((h) => (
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

// --- src/pages/admin/AdminCampusTwinPage.tsx ---
export const AdminCampusTwinPage: React.FC = () => {
  const { structures, complaints } = useCampus();
  const [selectedCode, setSelectedCode] = useState(structures[0]?.code || 'MAIN');
  const [preset, setPreset] = useState<CameraPresetKey>('overview');
  const [view2D, setView2D] = useState(false);

  const issueCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of complaints) {
      if (c.status !== 'Resolved') {
        map[c.building] = (map[c.building] || 0) + 1;
      }
    }
    return map;
  }, [complaints]);

  const selected = structures.find((s) => s.code === selectedCode) || structures[0];
  const buildingComplaints = useMemo(
    () => complaints.filter((c) => selected && c.building === selected.name),
    [complaints, selected]
  );

  return (
    <DashboardLayout
      title="3D Single Building Digital Twin"
      subtitle="Spatial telemetry across wings, floors, and active maintenance tickets of the main college building"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setView2D(false);
                  setPreset(key);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                  !view2D && preset === key
                    ? 'bg-cyanx-400/20 text-cyanx-300 border-cyanx-400/45'
                    : 'bg-[#0F1B34] text-slate-300 border-slate-700'
                }`}
              >
                {CAMERA_PRESETS[key].label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setView2D((p) => !p)} className="btn-secondary py-1.5 px-3 text-xs">
            <Layers className="w-3.5 h-3.5" /> {view2D ? 'Switch to 3D Twin' : '2D Schematic'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 h-[460px] rounded-2xl overflow-hidden border border-cyanx-400/25 bg-[#060B17]">
            {view2D ? (
              <CampusFallback2D
                structures={structures}
                selectedCode={selectedCode}
                onSelectStructure={(s) => setSelectedCode(s.code)}
              />
            ) : (
              <HeroCampusCanvas
                structures={structures}
                selectedCode={selectedCode}
                onSelectStructure={(s) => setSelectedCode(s.code)}
                preset={preset}
                interactive
                issueCountsByBuilding={issueCounts}
              />
            )}
          </div>

          <div className="lg:col-span-4 glass-panel p-5 space-y-4">
            {selected && (
              <div>
                <span className="text-xs font-semibold text-cyanx-300">{selected.zone} • {selected.floors} Floors</span>
                <h2 className="font-display font-bold text-xl text-white mt-0.5">{selected.name}</h2>
                <p className="text-xs text-slate-300 mt-1">{selected.description}</p>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Tickets in {selected?.code} ({buildingComplaints.length})
              </p>
              {buildingComplaints.length === 0 ? (
                <p className="text-xs text-emerald-300 p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30">
                  No open maintenance issues reported in this structure.
                </p>
              ) : (
                buildingComplaints.map((c) => (
                  <Link
                    key={c.id}
                    to={`/admin/complaints/${c.id}`}
                    className="block p-3 rounded-xl bg-[#080F20] border border-slate-800 hover:border-cyanx-400/40 text-xs"
                  >
                    <div className="flex justify-between">
                      <span className="font-mono text-cyanx-300 font-bold">{c.ticketCode}</span>
                      <span className="text-amber-300">{c.status}</span>
                    </div>
                    <p className="text-white font-medium mt-0.5">{c.title}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminUsersPage.tsx ---
export const AdminUsersPage: React.FC = () => {
  const { user: currentUser, users, toggleUserActive } = useCampus();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const rOk = roleFilter === 'All' || u.role === roleFilter;
      const qOk =
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q);
      return rOk && qOk;
    });
  }, [users, search, roleFilter]);

  return (
    <DashboardLayout title="User & Staff Management" subtitle="Control access across Students, Faculty, Maintenance Staff, and Administrators">
      <div className="space-y-5">
        <div className="glass-panel p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or department..."
              className="input-field pl-10"
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field sm:w-44">
            <option value="All">All Roles</option>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
            <option value="staff">Maintenance Staff</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div className="glass-panel overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="p-4">User</th>
                <th className="p-4">Role</th>
                <th className="p-4">Department / Specialty</th>
                <th className="p-4">Status</th>
                <th className="p-4">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="p-4">
                    <p className="font-semibold text-white">{u.fullName}</p>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </td>
                  <td className="p-4"><RoleBadge role={u.role} /></td>
                  <td className="p-4 text-xs text-slate-300">
                    {u.department}
                    {u.staffSpecialty && <span className="block text-cyanx-300">{u.staffSpecialty}</span>}
                  </td>
                  <td className="p-4">
                    <span className={`text-xs font-semibold ${u.isActive ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="p-4">
                    {u.id === currentUser?.id ? (
                      <span className="text-xs text-slate-500">Current Session</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id)}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        {u.isActive ? (
                          <>
                            <ShieldOff className="w-3.5 h-3.5 text-rose-400" /> Suspend
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Activate
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminDepartmentsPage.tsx ---
export const AdminDepartmentsPage: React.FC = () => {
  const { departments, structures, saveDepartment } = useCampus();
  const [editingId, setEditingId] = useState<string | undefined>();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [building, setBuilding] = useState(structures[0]?.name || 'Main Central Block');
  const [headName, setHeadName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [description, setDescription] = useState('');
  const [studentCount, setStudentCount] = useState(180);
  const [facultyCount, setFacultyCount] = useState(12);

  const resetForm = () => {
    setEditingId(undefined);
    setCode('');
    setName('');
    setBuilding(structures[0]?.name || 'Main Central Block');
    setHeadName('');
    setContactEmail('');
    setDescription('');
    setStudentCount(180);
    setFacultyCount(12);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDepartment({
      id: editingId,
      code: code.toUpperCase(),
      name,
      building,
      headName,
      contactEmail,
      description,
      studentCount,
      facultyCount,
    });
    resetForm();
  };

  return (
    <DashboardLayout title="Department Management" subtitle="Configure university departments, academic heads, and capacities">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 glass-panel p-6 space-y-3.5 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-cyanx-400" />
              {editingId ? 'Edit Department' : 'Add Department'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Code (e.g. BIO)"
            className="input-field"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Department Name"
            className="input-field"
          />
          <select value={building} onChange={(e) => setBuilding(e.target.value)} className="input-field">
            {structures.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={headName}
            onChange={(e) => setHeadName(e.target.value)}
            placeholder="Head of Department"
            className="input-field"
          />
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="hod@campusnexa.ai"
            className="input-field"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Students</label>
              <input
                type="number"
                min={1}
                value={studentCount}
                onChange={(e) => setStudentCount(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Faculty</label>
              <input
                type="number"
                min={1}
                value={facultyCount}
                onChange={(e) => setFacultyCount(Number(e.target.value))}
                className="input-field"
              />
            </div>
          </div>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Overview..."
            className="input-field"
          />
          <button type="submit" className="btn-primary w-full">
            {editingId ? 'Save Changes' : 'Save Department'}
          </button>
        </form>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {departments.map((d) => (
            <div key={d.id} className="glass-panel p-5 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyanx-400/15 text-cyanx-300 border border-cyanx-400/35 font-bold">
                    {d.code}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" /> {d.building}
                  </span>
                </div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-iris-400 shrink-0" /> {d.name}
                </h3>
                <p className="text-xs text-slate-300">{d.description}</p>
              </div>
              <div className="pt-2 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                <span>
                  HOD: {d.headName} • {d.studentCount} Students
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(d.id);
                    setCode(d.code);
                    setName(d.name);
                    setBuilding(d.building);
                    setHeadName(d.headName);
                    setContactEmail(d.contactEmail);
                    setDescription(d.description);
                    setStudentCount(d.studentCount);
                    setFacultyCount(d.facultyCount);
                  }}
                  className="btn-secondary py-1 px-2 text-xs"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminAcademicsPage.tsx ---
export const AdminAcademicsPage: React.FC = () => {
  const { subjects, marks, attendance, updateMark, updateAttendance } = useCampus();
  const [markDrafts, setMarkDrafts] = useState<Record<string, { internalMarks: number; practicalMarks: number; externalMarks: number }>>({});
  const [attDrafts, setAttDrafts] = useState<Record<string, { attendedClasses: number; totalClasses: number }>>({});

  return (
    <DashboardLayout title="Academic Governance" subtitle="Monitor university subjects and manage official student marks & attendance">
      <div className="space-y-6">
        <div className="glass-panel p-5">
          <h2 className="font-display font-bold text-base text-white mb-3 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-cyanx-400" /> Active Subjects ({subjects.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {subjects.map((s) => (
              <div key={s.id} className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 text-xs">
                <span className="font-bold text-cyanx-300">{s.code} • Sem {s.semester}</span>
                <p className="text-sm font-semibold text-white mt-0.5">{s.name}</p>
                <p className="text-slate-400 mt-0.5">{s.facultyName}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-5 overflow-x-auto">
          <h2 className="font-display font-bold text-base text-white mb-3">Marks Registry</h2>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2">Student</th>
                <th className="pb-2">Subject</th>
                <th className="pb-2">Internal</th>
                <th className="pb-2">Practical</th>
                <th className="pb-2">External</th>
                <th className="pb-2">Grade</th>
                <th className="pb-2">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {marks.map((m) => {
                const v = markDrafts[m.id] || {
                  internalMarks: m.internalMarks,
                  practicalMarks: m.practicalMarks,
                  externalMarks: m.externalMarks,
                };
                return (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-3 text-white font-medium">{m.studentName || m.studentId}</td>
                    <td className="py-2.5 pr-3 text-cyanx-300">{m.subjectCode}</td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        value={v.internalMarks}
                        onChange={(e) => setMarkDrafts((p) => ({ ...p, [m.id]: { ...v, internalMarks: Number(e.target.value) } }))}
                        className="input-field w-16 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={v.practicalMarks}
                        onChange={(e) => setMarkDrafts((p) => ({ ...p, [m.id]: { ...v, practicalMarks: Number(e.target.value) } }))}
                        className="input-field w-16 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={v.externalMarks}
                        onChange={(e) => setMarkDrafts((p) => ({ ...p, [m.id]: { ...v, externalMarks: Number(e.target.value) } }))}
                        className="input-field w-16 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-emerald-300">{m.grade}</td>
                    <td className="py-2.5">
                      <button type="button" onClick={() => updateMark(m.id, v)} className="btn-primary py-1 px-2.5 text-xs">
                        <Save className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="glass-panel p-5 overflow-x-auto">
          <h2 className="font-display font-bold text-base text-white mb-3">Attendance Registry</h2>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2">Student ID</th>
                <th className="pb-2">Subject</th>
                <th className="pb-2">Attended</th>
                <th className="pb-2">Total</th>
                <th className="pb-2">%</th>
                <th className="pb-2">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {attendance.map((a) => {
                const v = attDrafts[a.id] || { attendedClasses: a.attendedClasses, totalClasses: a.totalClasses };
                const pct = v.totalClasses > 0 ? Math.round((v.attendedClasses / v.totalClasses) * 100) : 100;
                return (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-3 font-mono text-xs text-slate-300">{a.studentId}</td>
                    <td className="py-2.5 pr-3 text-white">{a.subjectCode} — {a.subjectName}</td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        min={0}
                        max={v.totalClasses}
                        value={v.attendedClasses}
                        onChange={(e) => setAttDrafts((p) => ({ ...p, [a.id]: { ...v, attendedClasses: Number(e.target.value) } }))}
                        className="input-field w-16 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-2">
                      <input
                        type="number"
                        min={1}
                        value={v.totalClasses}
                        onChange={(e) => setAttDrafts((p) => ({ ...p, [a.id]: { ...v, totalClasses: Number(e.target.value) } }))}
                        className="input-field w-16 py-1 text-xs"
                      />
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-cyanx-300">{pct}%</td>
                    <td className="py-2.5">
                      <button type="button" onClick={() => updateAttendance(a.id, v)} className="btn-primary py-1 px-2.5 text-xs">
                        <Save className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminFacilitiesPage.tsx ---
const ADMIN_FACILITY_CATEGORIES: FacilityCategory[] = [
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

export const AdminFacilitiesPage: React.FC = () => {
  const { facilities, structures, saveFacility, deleteFacility } = useCampus();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<FacilityCategory>('Laboratories');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [building, setBuilding] = useState(structures[0]?.name || 'Main Central Block');
  const [operatingHours, setOperatingHours] = useState('08:00 AM – 08:00 PM');
  const [contactPhone, setContactPhone] = useState('+91-80-4100-1200');
  const [contactEmail, setContactEmail] = useState('facility@campusnexa.ai');
  const [status, setStatus] = useState<Facility['status']>('Open');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveFacility({
      name,
      category,
      description,
      location,
      building,
      operatingHours,
      contactPhone,
      contactEmail,
      status,
      highlights: ['Verified CampusNexa.ai Facility'],
    });
    setName('');
    setDescription('');
    setLocation('');
  };

  return (
    <DashboardLayout title="Facility Management" subtitle="Add, update status, or manage campus facilities directory">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 glass-panel p-5 space-y-3 h-fit">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-cyanx-400" /> Add Campus Facility
          </h2>
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Facility Name" className="input-field" />
          <select value={category} onChange={(e) => setCategory(e.target.value as FacilityCategory)} className="input-field">
            {ADMIN_FACILITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={building} onChange={(e) => setBuilding(e.target.value)} className="input-field">
            {structures.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </select>
          <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Floor / Wing" className="input-field" />
          <input type="text" required value={operatingHours} onChange={(e) => setOperatingHours(e.target.value)} placeholder="Operating Hours" className="input-field" />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" required value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="Phone" className="input-field" />
            <select value={status} onChange={(e) => setStatus(e.target.value as Facility['status'])} className="input-field">
              {['Open', '24/7', 'Maintenance', 'Restricted'].map((st) => <option key={st} value={st}>{st}</option>)}
            </select>
          </div>
          <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Email" className="input-field" />
          <textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description..." className="input-field" />
          <button type="submit" className="btn-primary w-full">Save Facility</button>
        </form>

        <div className="lg:col-span-8 space-y-3">
          {facilities.map((f) => (
            <div key={f.id} className="glass-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <Building2 className="w-3.5 h-3.5 text-cyanx-400" />
                  <span className="text-cyanx-300 font-semibold">{f.category}</span>
                  <span className="text-slate-400">• {f.operatingHours}</span>
                </div>
                <p className="font-display font-bold text-base text-white mt-0.5">{f.name}</p>
                <p className="text-xs text-slate-400">{f.location} ({f.building})</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={f.status}
                  onChange={(e) => saveFacility({ ...f, status: e.target.value as Facility['status'] })}
                  className="input-field w-auto py-1.5 text-xs"
                >
                  {['Open', '24/7', 'Maintenance', 'Restricted'].map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
                <button type="button" onClick={() => deleteFacility(f.id)} className="btn-danger py-1.5 px-2.5 text-xs">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminEventsPage.tsx ---
export const AdminEventsPage: React.FC = () => {
  const {
    events,
    announcements,
    saveEvent,
    deleteEvent,
    saveAnnouncement,
    deleteAnnouncement,
  } = useCampus();

  const [editingAnnId, setEditingAnnId] = useState<string | undefined>();
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<Announcement['category']>('Examination');
  const [annContent, setAnnContent] = useState('');
  const [annPinned, setAnnPinned] = useState(true);

  const [editingEvtId, setEditingEvtId] = useState<string | undefined>();
  const [evtTitle, setEvtTitle] = useState('');
  const [evtCategory, setEvtCategory] = useState<CampusEvent['category']>('Hackathon');
  const [evtDate, setEvtDate] = useState('2026-12-27');
  const [evtVenue, setEvtVenue] = useState('Main Central Block • Seminar Hall');
  const [evtOrganizer, setEvtOrganizer] = useState('CampusNexa.ai Student Council');
  const [evtDesc, setEvtDesc] = useState('');

  const resetAnnForm = () => {
    setEditingAnnId(undefined);
    setAnnTitle('');
    setAnnCategory('Examination');
    setAnnContent('');
    setAnnPinned(true);
  };

  const resetEvtForm = () => {
    setEditingEvtId(undefined);
    setEvtTitle('');
    setEvtCategory('Hackathon');
    setEvtDate('2026-12-27');
    setEvtVenue('Main Central Block • Seminar Hall');
    setEvtOrganizer('CampusNexa.ai Student Council');
    setEvtDesc('');
  };

  return (
    <DashboardLayout
      title="Events & Announcements Console"
      subtitle="Create, edit, and remove campus events and official circulars"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Announcements Manager */}
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveAnnouncement({
                id: editingAnnId,
                title: annTitle,
                category: annCategory,
                content: annContent,
                isPinned: annPinned,
              });
              resetAnnForm();
            }}
            className="glass-panel p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyanx-400" />
                {editingAnnId ? 'Edit Official Notice' : 'Publish Official Notice'}
              </h2>
              {editingAnnId && (
                <button
                  type="button"
                  onClick={resetAnnForm}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Notice Title"
              className="input-field"
            />
            <select
              value={annCategory}
              onChange={(e) => setAnnCategory(e.target.value as Announcement['category'])}
              className="input-field"
            >
              {['Examination', 'Holiday', 'Academic', 'General', 'Placement'].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              rows={3}
              required
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              placeholder="Notice details..."
              className="input-field"
            />
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={annPinned}
                onChange={(e) => setAnnPinned(e.target.checked)}
              />{' '}
              Pin notice
            </label>
            <button type="submit" className="btn-primary w-full">
              {editingAnnId ? 'Save Notice Changes' : 'Publish Notice'}
            </button>
          </form>

          <div className="space-y-2.5">
            {announcements.map((a) => (
              <div key={a.id} className="glass-panel p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] text-cyanx-300 font-semibold">
                    {a.category} • {formatDateShort(a.createdAt)} {a.isPinned ? '• Pinned' : ''}
                  </span>
                  <p className="text-sm font-bold text-white">{a.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{a.content}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${a.title}`}
                    onClick={() => {
                      setEditingAnnId(a.id);
                      setAnnTitle(a.title);
                      setAnnCategory(a.category);
                      setAnnContent(a.content);
                      setAnnPinned(a.isPinned);
                    }}
                    className="btn-secondary py-1.5 px-2.5 text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${a.title}`}
                    onClick={() => deleteAnnouncement(a.id)}
                    className="btn-danger py-1.5 px-2.5 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Events Manager */}
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveEvent({
                id: editingEvtId,
                title: evtTitle,
                category: evtCategory,
                description: evtDesc,
                date: `${evtDate}T10:00:00Z`,
                venue: evtVenue,
                organizer: evtOrganizer,
                registrationOpen: true,
              });
              resetEvtForm();
            }}
            className="glass-panel p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-iris-400" />
                {editingEvtId ? 'Edit Campus Event' : 'Create Campus Event'}
              </h2>
              {editingEvtId && (
                <button
                  type="button"
                  onClick={resetEvtForm}
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>
            <input
              type="text"
              required
              value={evtTitle}
              onChange={(e) => setEvtTitle(e.target.value)}
              placeholder="Event Title"
              className="input-field"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={evtCategory}
                onChange={(e) => setEvtCategory(e.target.value as CampusEvent['category'])}
                className="input-field"
              >
                {['Hackathon', 'Workshop', 'Seminar', 'Competition', 'Cultural', 'Tech Fest'].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                required
                value={evtDate}
                onChange={(e) => setEvtDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={evtVenue}
                onChange={(e) => setEvtVenue(e.target.value)}
                placeholder="Venue"
                className="input-field"
              />
              <input
                type="text"
                required
                value={evtOrganizer}
                onChange={(e) => setEvtOrganizer(e.target.value)}
                placeholder="Organizer"
                className="input-field"
              />
            </div>
            <textarea
              rows={3}
              required
              value={evtDesc}
              onChange={(e) => setEvtDesc(e.target.value)}
              placeholder="Event description..."
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              {editingEvtId ? 'Save Event Changes' : 'Publish Event'}
            </button>
          </form>

          <div className="space-y-2.5">
            {events.map((e) => (
              <div key={e.id} className="glass-panel p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] text-iris-400 font-semibold">
                    {e.category} • {formatDateShort(e.date)}
                  </span>
                  <p className="text-sm font-bold text-white">{e.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {e.venue} • {e.registeredUserIds.length} registered
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Edit ${e.title}`}
                    onClick={() => {
                      setEditingEvtId(e.id);
                      setEvtTitle(e.title);
                      setEvtCategory(e.category);
                      setEvtDate(e.date.slice(0, 10));
                      setEvtVenue(e.venue);
                      setEvtOrganizer(e.organizer);
                      setEvtDesc(e.description);
                    }}
                    className="btn-secondary py-1.5 px-2.5 text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${e.title}`}
                    onClick={() => deleteEvent(e.id)}
                    className="btn-danger py-1.5 px-2.5 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminModerationPage.tsx ---
export const AdminModerationPage: React.FC = () => {
  const { allFeedbackAdmin, faculty, moderateFeedback } = useCampus();

  return (
    <DashboardLayout
      title="Faculty Feedback Moderation"
      subtitle="Ensure student feedback remains constructive, respectful, and anonymous on public views"
    >
      <div className="space-y-4 max-w-4xl">
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center gap-2.5 text-xs text-emerald-200">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Student identities remain hidden from public faculty rating pages; moderation protects against abusive/defamatory reviews.</span>
        </div>

        {allFeedbackAdmin.map((fb) => {
          const prof = faculty.find((f) => f.id === fb.facultyId);
          return (
            <div key={fb.id} className="glass-panel p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-white">{prof?.name || fb.facultyId}</span>
                  <span className="text-cyanx-300">• {fb.subjectName}</span>
                  <span className="text-amber-300 font-semibold">★ {fb.overallExperience}/5</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                      fb.moderationStatus === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                        : fb.moderationStatus === 'Flagged'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-400/35'
                          : 'bg-rose-500/15 text-rose-300 border-rose-400/35'
                    }`}
                  >
                    {fb.moderationStatus}
                  </span>
                </div>
                <p className="text-sm text-slate-200">{fb.writtenFeedback}</p>
                {fb.flaggedReason && <p className="text-xs text-amber-300">Auto-flag note: {fb.flaggedReason}</p>}
                <p className="text-[11px] text-slate-500">Submitted {formatDateShort(fb.createdAt)}</p>
              </div>

              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => moderateFeedback(fb.id, 'Approved')}
                  className="btn-secondary py-1.5 px-2.5 text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => moderateFeedback(fb.id, 'Flagged')}
                  className="btn-secondary py-1.5 px-2.5 text-xs"
                >
                  <Flag className="w-3.5 h-3.5 text-amber-400" /> Flag
                </button>
                <button
                  type="button"
                  onClick={() => moderateFeedback(fb.id, 'Hidden')}
                  className="btn-danger py-1.5 px-2.5 text-xs"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Hide
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminGrievancesPage.tsx ---
export const AdminGrievancesPage: React.FC = () => {
  const { grievances, updateGrievance } = useCampus();
  const [resolutions, setResolutions] = useState<Record<string, { status: Grievance['status']; text: string }>>({});

  return (
    <DashboardLayout
      title="Confidential Grievance Desk"
      subtitle="Review student academic and administrative grievances and issue official resolutions"
    >
      <div className="space-y-4 max-w-4xl">
        {grievances.map((g) => {
          const draft = resolutions[g.id] || {
            status: g.status,
            text: g.adminResolution || '',
          };
          return (
            <div key={g.id} className="glass-panel p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-cyanx-300 font-bold">{g.trackingCode} • {g.category}</span>
                <span className="text-slate-400">Logged {formatDateShort(g.createdAt)}</span>
              </div>
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" /> {g.subject}
              </h2>
              <p className="text-sm text-slate-300">{g.details}</p>

              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    value={draft.status}
                    onChange={(e) =>
                      setResolutions((p) => ({
                        ...p,
                        [g.id]: { ...draft, status: e.target.value as Grievance['status'] },
                      }))
                    }
                    className="input-field sm:w-44"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                  <input
                    type="text"
                    value={draft.text}
                    onChange={(e) =>
                      setResolutions((p) => ({
                        ...p,
                        [g.id]: { ...draft, text: e.target.value },
                      }))
                    }
                    placeholder="Official confidential response to student..."
                    className="input-field flex-1"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateGrievance(g.id, {
                        status: draft.status,
                        adminResolution: draft.text,
                      })
                    }
                    className="btn-primary shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Save Update
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
};

// --- src/pages/admin/AdminAnalyticsPage.tsx ---
const PIE_COLORS = ['#22D3EE', '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B'];

export const AdminAnalyticsPage: React.FC = () => {
  const { complaints, departments, faculty, publicFeedback } = useCampus();

  const categoryData = useMemo(() => buildComplaintCategoryMetrics(complaints), [complaints]);
  const healthScore = useMemo(() => computeCampusHealthScore(complaints), [complaints]);
  const facultyLeaderboard = useMemo(
    () => buildFacultyTopHighlights(faculty, publicFeedback),
    [faculty, publicFeedback]
  );

  const statusDist = useMemo(() => {
    const statuses = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved'] as const;
    return statuses
      .map((s) => ({ name: s, value: complaints.filter((c) => c.status === s).length }))
      .filter((d) => d.value > 0);
  }, [complaints]);

  return (
    <DashboardLayout title="Campus Analytics & Reports" subtitle="Institutional health score, department distribution & verified faculty metrics">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Campus Health Score</p>
            <p className="font-display font-bold text-3xl text-cyanx-300 mt-1">{healthScore} / 100</p>
            <p className="text-xs text-slate-400 mt-1">Computed from resolution ratio & critical alerts</p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Total Complaints Tracked</p>
            <p className="font-display font-bold text-3xl text-white mt-1">{complaints.length}</p>
            <p className="text-xs text-emerald-300 mt-1">
              {complaints.filter((c) => c.status === 'Resolved').length} resolved
            </p>
          </div>
          <div className="glass-panel p-5">
            <p className="text-xs text-slate-400">Verified Approved Faculty Reviews</p>
            <p className="font-display font-bold text-3xl text-iris-400 mt-1">{publicFeedback.length}</p>
            <p className="text-xs text-slate-400 mt-1">Across {faculty.length} faculty members</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5">
            <h2 className="font-display font-bold text-base text-white mb-4">Complaints by Category</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="category" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px' }} />
                  <Bar dataKey="count" name="Complaints" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-5">
            <h2 className="font-display font-bold text-base text-white mb-4">Complaint Lifecycle Breakdown</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDist} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                    {statusDist.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5">
            <h2 className="font-display font-bold text-base text-white mb-4">Department Population</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departments}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="code" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0B1325', borderColor: '#334155', borderRadius: '12px' }} />
                  <Bar dataKey="studentCount" name="Students" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-5 space-y-3">
            <h2 className="font-display font-bold text-base text-white">Verified Faculty Rating Summary</h2>
            {facultyLeaderboard.map(({ faculty: f, rating }) => (
              <div key={f.id} className="p-3 rounded-xl bg-[#080F20] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-white">{f.name}</p>
                  <p className="text-slate-400">{f.department}</p>
                </div>
                <span className="font-bold text-amber-300">
                  {rating.reviewCount > 0 ? `★ ${rating.overallAverage.toFixed(1)} (${rating.reviewCount})` : 'No ratings'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
