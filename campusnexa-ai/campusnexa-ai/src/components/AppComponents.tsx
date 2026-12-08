import React, { useState, useEffect, useMemo } from 'react';
import { AlertCircle, CheckCircle2, Info, X, Bell, Compass, GraduationCap, LayoutDashboard, LogOut, Menu, Search, Sparkles, Github, Globe, Linkedin, Mail, MapPin, Phone, ShieldCheck, Twitter, BookOpen, Building2, Calendar, Users, Bot, ExternalLink, Loader2, Send, Trash2, AlertTriangle, BarChart3, Briefcase, CheckSquare, FileText, HelpCircle, Home, Layers, MessageSquareWarning, PackageSearch, Settings, ShieldAlert, UserCircle, Wrench } from 'lucide-react';
import { useCampus } from '@/context/CampusContext';
import { type ComplaintPriority, type ComplaintStatus, type UserRole } from '@/types/campus';
import { Navigate, useLocation, Link, NavLink, useNavigate } from 'react-router-dom';
import { askCampusAssistant } from '@/services/aiService';

// --- src/components/StatusBadges.tsx ---
const STATUS_STYLES: Record<ComplaintStatus, string> = {
  Submitted: 'bg-slate-500/20 text-slate-200 border-slate-500/40',
  'Under Review': 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
  Assigned: 'bg-blue-500/20 text-blue-300 border-blue-400/40',
  'In Progress': 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
  Resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
};

const PRIORITY_STYLES: Record<ComplaintPriority, string> = {
  Low: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  High: 'bg-orange-500/20 text-orange-300 border-orange-400/45',
  Critical: 'bg-rose-500/20 text-rose-300 border-rose-400/50',
};

const ROLE_STYLES: Record<UserRole, string> = {
  student: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35',
  faculty: 'bg-iris-500/20 text-iris-400 border-iris-400/40',
  staff: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
  admin: 'bg-blue-500/20 text-blue-300 border-blue-400/45',
};

export const ComplaintStatusBadge: React.FC<{ status: ComplaintStatus }> = ({ status }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[status]}`}>
    {status}
  </span>
);

export const ComplaintPriorityBadge: React.FC<{ priority: ComplaintPriority }> = ({ priority }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${PRIORITY_STYLES[priority]}`}>
    {priority}
  </span>
);

export const RoleBadge: React.FC<{ role: UserRole }> = ({ role }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${ROLE_STYLES[role]}`}>
    {role}
  </span>
);

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useCampus();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 right-4 z-[70] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto glass-panel-elevated p-3.5 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2"
        >
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />}
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-cyanx-400 shrink-0 mt-0.5" />}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white">{toast.title}</p>
            {toast.message && <p className="text-xs text-slate-300 mt-0.5">{toast.message}</p>}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white p-0.5 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

// --- src/components/ProtectedRoute.tsx ---
interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

export function getRoleHomeRoute(role: UserRole): string {
  switch (role) {
    case 'student':
      return '/student/dashboard';
    case 'faculty':
      return '/faculty-portal/dashboard';
    case 'staff':
      return '/staff/dashboard';
    case 'admin':
      return '/admin/dashboard';
  }
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, loading } = useCampus();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#060B17]">
        <div className="glass-panel p-6 flex items-center gap-3 text-slate-300">
          <div className="w-5 h-5 rounded-full border-2 border-cyanx-400 border-t-transparent animate-spin" />
          <span className="text-sm font-medium">Verifying CampusNexa.ai session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

// --- src/components/Navbar.tsx ---
const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Faculty', to: '/faculty' },
  { label: 'Academics', to: '/academics' },
  { label: 'AI Assistant', to: '/ai-assistant' },
  { label: 'About', to: '/about' },
];

export const Navbar: React.FC = () => {
  const { user, isDemoMode, notifications, setSearchOpen, logout } = useCampus();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-[#060B17]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#22D3EE]/25 via-[#2563EB]/30 to-[#8B5CF6]/30 border border-cyanx-400/40 flex items-center justify-center shadow-glow">
            <GraduationCap className="w-5 h-5 text-cyanx-400 group-hover:scale-105 transition-transform" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-base tracking-tight text-white flex items-center gap-1.5">
              CampusNexa.ai <span className="text-cyanx-400">AI</span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">Smart Campus Ecosystem</p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-cyanx-300 bg-cyanx-400/10 border border-cyanx-400/25'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {isDemoMode && (
            <span
              title="Running in Local Demo Mode with sample data persisted in browser storage"
              className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-iris-500/15 text-iris-400 border border-iris-400/30"
            >
              <Sparkles className="w-3 h-3" /> Demo Mode
            </span>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0F1B34]/80 border border-slate-700/70 text-xs sm:text-sm text-slate-300 hover:text-white hover:border-cyanx-400/40 transition-colors"
            aria-label="Search CampusNexa.ai"
          >
            <Search className="w-4 h-4 text-cyanx-400" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] rounded bg-slate-800 text-slate-400 border border-slate-700">
              Ctrl K
            </kbd>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/student/notifications"
                className="relative p-2 rounded-xl bg-[#0F1B34]/80 border border-slate-700/70 text-slate-300 hover:text-white hover:border-cyanx-400/40 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-cyanx-400 text-[#060B17] text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                to={getRoleHomeRoute(user.role)}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#3B82F6] hover:to-[#60A5FA] text-sm font-semibold text-white border border-cyanx-400/20 transition-all"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="hidden md:inline-flex p-2 rounded-xl bg-[#0F1B34]/80 border border-slate-700/70 text-slate-300 hover:text-rose-300 hover:border-rose-500/40 transition-colors"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary py-2 px-4 text-sm">
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-xl bg-[#0F1B34]/80 border border-slate-700/70 text-slate-200 hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800/80 bg-[#0B1325]/95 backdrop-blur-xl px-4 py-4 space-y-2">
          {user && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[#152546]/60 border border-slate-700/50 mb-2">
              <div>
                <p className="text-sm font-semibold text-white">{user.fullName}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
              <RoleBadge role={user.role} />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-xl text-sm font-medium text-center border ${
                    isActive
                      ? 'bg-cyanx-400/15 text-cyanx-300 border-cyanx-400/35'
                      : 'bg-[#0F1B34]/60 text-slate-200 border-slate-800 hover:border-slate-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/library"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-center bg-[#0F1B34]/60 text-slate-200 border border-slate-800"
            >
              Digital Library
            </Link>
            <Link
              to="/campus-map"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-center bg-[#0F1B34]/60 text-slate-200 border border-slate-800 flex items-center justify-center gap-1.5"
            >
              <Compass className="w-4 h-4 text-cyanx-400" /> Location Directory
            </Link>
          </div>

          {user ? (
            <div className="flex gap-2 pt-2">
              <Link
                to={getRoleHomeRoute(user.role)}
                onClick={() => setMobileOpen(false)}
                className="btn-primary flex-1"
              >
                Open Dashboard
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setMobileOpen(false);
                  await logout();
                  navigate('/');
                }}
                className="btn-danger"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary w-full mt-2">
              Login to CampusNexa.ai
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

// --- src/components/Footer.tsx ---
export const Footer: React.FC = () => {
  const { isDemoMode } = useCampus();

  return (
    <footer className="border-t border-slate-800/80 bg-[#050914] pt-14 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800/80">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#22D3EE]/25 to-[#8B5CF6]/30 border border-cyanx-400/40 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-cyanx-400" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                CampusNexa.ai <span className="text-cyanx-400">AI</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              One Campus. One Platform. Every Student Need. Uniting academics, facilities, maintenance operations, and AI intelligence.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="p-2 rounded-lg bg-[#0F1B34] border border-slate-800 text-slate-400 hover:text-cyanx-400 hover:border-cyanx-400/40 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="p-2 rounded-lg bg-[#0F1B34] border border-slate-800 text-slate-400 hover:text-cyanx-400 hover:border-cyanx-400/40 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X Twitter"
                className="p-2 rounded-lg bg-[#0F1B34] border border-slate-800 text-slate-400 hover:text-cyanx-400 hover:border-cyanx-400/40 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <Link
                to="/about"
                aria-label="CampusNexa.ai Architecture"
                className="p-2 rounded-lg bg-[#0F1B34] border border-slate-800 text-slate-400 hover:text-cyanx-400 hover:border-cyanx-400/40 transition-colors"
              >
                <Globe className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Core Modules */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Campus Ecosystem
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/academics" className="hover:text-cyanx-300 transition-colors">Academic Management</Link></li>
              <li><Link to="/library" className="hover:text-cyanx-300 transition-colors">Digital Library & Notes</Link></li>
              <li><Link to="/facilities" className="hover:text-cyanx-300 transition-colors">Facilities Directory</Link></li>
              <li><Link to="/faculty" className="hover:text-cyanx-300 transition-colors">Faculty & Verified Ratings</Link></li>
              <li><Link to="/events" className="hover:text-cyanx-300 transition-colors">Events & Announcements</Link></li>
            </ul>
          </div>

          {/* Student Services & AI */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Student Services & AI
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/ai-assistant" className="hover:text-cyanx-300 transition-colors">AI Campus Assistant</Link></li>
              <li><Link to="/ai-summarizer" className="hover:text-cyanx-300 transition-colors">AI Notes Summarizer</Link></li>
              <li><Link to="/doubts" className="hover:text-cyanx-300 transition-colors">Student Doubt Solver</Link></li>
              <li><Link to="/lost-found" className="hover:text-cyanx-300 transition-colors">Lost & Found Desk</Link></li>
              <li><Link to="/placements" className="hover:text-cyanx-300 transition-colors">Placement & Career Portal</Link></li>
              <li><Link to="/grievances" className="hover:text-cyanx-300 transition-colors">Confidential Grievance Cell</Link></li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Campus Command Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyanx-400 shrink-0 mt-0.5" />
                <span>Varale, Talegaon, Pune • Smart College Complex</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyanx-400 shrink-0" />
                <span>Helpdesk: +91-80-4100-1109 | Emergency: 112</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyanx-400 shrink-0" />
                <span>support@campusnexa.ai</span>
              </li>
              <li className="flex items-center gap-2.5 pt-1 text-xs text-emerald-300">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{isDemoMode ? 'Local Demo Mode (Sample Institutional Data)' : 'Connected to Supabase Live RLS'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CampusNexa.ai Ecosystem. Built for modern connected universities.</p>
          <div className="flex items-center gap-4">
            <Link to="/campus-map" className="hover:text-slate-300">Location Directory</Link>
            <Link to="/about" className="hover:text-slate-300">Security & Privacy</Link>
            <Link to="/login" className="hover:text-slate-300">Role Portals</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- src/components/GlobalSearchModal.tsx ---
interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  to: string;
  icon: React.ReactNode;
}

export const GlobalSearchModal: React.FC = () => {
  const {
    searchOpen,
    setSearchOpen,
    facilities,
    faculty,
    studyMaterials,
    events,
    structures,
  } = useCampus();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const entries = useMemo<SearchEntry[]>(() => {
    const quickLinks: SearchEntry[] = [
      { id: 'q-ai', title: 'AI Campus Assistant', subtitle: 'Ask academic or campus questions', category: 'AI', to: '/ai-assistant', icon: <Sparkles className="w-4 h-4 text-cyanx-400" /> },
      { id: 'q-sum', title: 'AI Notes Summarizer', subtitle: 'Summarize study documents & extract flashcards', category: 'AI', to: '/ai-summarizer', icon: <Sparkles className="w-4 h-4 text-iris-400" /> },
      { id: 'q-map', title: 'Building Wing & Location Directory', subtitle: 'Find wings, rooms & facilities', category: 'Directory', to: '/campus-map', icon: <Compass className="w-4 h-4 text-cyanx-400" /> },
      { id: 'q-plc', title: 'Placement & Career Portal', subtitle: 'Drives, internships & preparation notes', category: 'Careers', to: '/placements', icon: <Building2 className="w-4 h-4 text-electric-400" /> },
      { id: 'q-lf', title: 'Lost & Found Portal', subtitle: 'Report or claim campus belongings', category: 'Services', to: '/lost-found', icon: <Compass className="w-4 h-4 text-amber-400" /> },
    ];

    const facEntries: SearchEntry[] = facilities.map((f) => ({
      id: `fac-${f.id}`,
      title: f.name,
      subtitle: `${f.category} • ${f.location}`,
      category: 'Facility',
      to: '/facilities',
      icon: <Building2 className="w-4 h-4 text-cyanx-400" />,
    }));

    const profEntries: SearchEntry[] = faculty.map((f) => ({
      id: `prof-${f.id}`,
      title: f.name,
      subtitle: `${f.department} • ${f.subjectsTaught.slice(0, 2).join(', ')}`,
      category: 'Faculty',
      to: '/faculty',
      icon: <Users className="w-4 h-4 text-iris-400" />,
    }));

    const libEntries: SearchEntry[] = studyMaterials.map((m) => ({
      id: `lib-${m.id}`,
      title: m.title,
      subtitle: `${m.subjectName} • ${m.materialType}`,
      category: 'Library',
      to: '/library',
      icon: <BookOpen className="w-4 h-4 text-electric-400" />,
    }));

    const evtEntries: SearchEntry[] = events.map((e) => ({
      id: `evt-${e.id}`,
      title: e.title,
      subtitle: `${e.category} • ${e.venue}`,
      category: 'Event',
      to: '/events',
      icon: <Calendar className="w-4 h-4 text-emerald-400" />,
    }));

    const mapEntries: SearchEntry[] = structures.map((s) => ({
      id: `str-${s.id}`,
      title: s.name,
      subtitle: `${s.zone} • ${s.floors} floors`,
      category: 'Building Wing',
      to: '/campus-map',
      icon: <Compass className="w-4 h-4 text-cyanx-300" />,
    }));

    return [...quickLinks, ...facEntries, ...profEntries, ...libEntries, ...evtEntries, ...mapEntries];
  }, [events, facilities, faculty, structures, studyMaterials]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 10);
    return entries
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [entries, query]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl glass-panel-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800">
          <Search className="w-5 h-5 text-cyanx-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search facilities, faculty, study notes, events, or campus buildings..."
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close Search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No matching campus resources found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                  navigate(item.to);
                }}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-[#152546]/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#0F1B34] border border-slate-700/70 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.title}</p>
                    <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                  </div>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// --- src/components/FloatingAiAssistant.tsx ---
const QUICK_PROMPTS = [
  'Where is the Central Library & what are its hours?',
  'Explain Raft leader election simply',
  'How do I submit a hostel maintenance complaint?',
  'Show Dr. Ananya Verma office hours',
];

export const FloatingAiAssistant: React.FC = () => {
  const {
    user,
    facilities,
    faculty,
    events,
    studyMaterials,
    aiDrawerOpen,
    setAiDrawerOpen,
    aiMessages,
    setAiMessages,
  } = useCampus();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user' as const,
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setAiMessages((prev) => [...prev, userMsg]);
    setInput('');
    setBusy(true);

    try {
      const response = await askCampusAssistant(
        trimmed,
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
      setAiMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          mode: 'demo',
          content: err instanceof Error ? err.message : 'Unable to respond right now.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setAiDrawerOpen(!aiDrawerOpen)}
        aria-label="Open CampusNexa.ai Assistant"
        className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#7C3AED] text-white font-semibold text-sm shadow-glass border border-cyanx-300/40 hover:scale-105 transition-transform"
      >
        <Sparkles className="w-4 h-4 text-cyanx-300" />
        <span className="hidden sm:inline">CampusNexa.ai</span>
      </button>

      {/* Slide-up Assistant Drawer */}
      {aiDrawerOpen && (
        <div className="fixed bottom-20 right-4 sm:right-5 z-[65] w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[75vh] glass-panel-elevated flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-[#0B1325]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyanx-400/15 border border-cyanx-400/40 flex items-center justify-center">
                <Bot className="w-4 h-4 text-cyanx-400" />
              </div>
              <div>
                <h3 className="text-sm font-display font-semibold text-white">CampusNexa.ai</h3>
                <p className="text-[11px] text-cyanx-300">Academic & Campus Copilot</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Link
                to="/ai-assistant"
                onClick={() => setAiDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-cyanx-300 hover:bg-white/5"
                title="Open Full AI Workspace"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  setAiMessages([
                    {
                      id: `reset-${Date.now()}`,
                      role: 'assistant',
                      mode: 'demo',
                      timestamp: new Date().toISOString(),
                      content: 'Chat cleared! How can CampusNexa.ai assist you today?',
                    },
                  ])
                }
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/5"
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setAiDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                aria-label="Close AI Drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {aiMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-electric-600 text-white rounded-br-sm'
                      : 'bg-[#152546]/85 border border-slate-700/60 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && msg.mode && (
                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {msg.mode === 'live'
                      ? 'Live Server AI'
                      : msg.mode === 'guard'
                        ? 'Privacy Guard Active'
                        : 'Demo AI Mode (No server API key)'}
                  </span>
                )}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-xs text-cyanx-300 px-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                CampusNexa.ai is thinking...
              </div>
            )}
          </div>

          {/* Suggested Chips */}
          <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendPrompt(q)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-[#0F1B34] border border-slate-700 text-slate-300 hover:border-cyanx-400/50 hover:text-cyanx-300 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="p-3 border-t border-slate-800 flex items-center gap-2 bg-[#0B1325]"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about subjects, facilities, exams..."
              className="input-field py-2 text-xs sm:text-sm"
            />
            <button type="submit" disabled={busy || !input.trim()} className="btn-cyan px-3 py-2">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

// --- src/layouts/PublicLayout.tsx ---
export const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

// --- src/layouts/DashboardLayout.tsx ---
interface SidebarItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

function getNavForRole(role: UserRole): { primary: SidebarItem[]; campus: SidebarItem[] } {
  const campusCommon: SidebarItem[] = [
    { label: 'Digital Library', to: '/library', icon: <BookOpen className="w-4 h-4" /> },
    { label: 'Facilities Directory', to: '/facilities', icon: <Building2 className="w-4 h-4" /> },
    { label: 'Faculty & Ratings', to: '/faculty', icon: <Users className="w-4 h-4" /> },
    { label: 'Events & Notices', to: '/events', icon: <Calendar className="w-4 h-4" /> },
    { label: 'AI Assistant', to: '/ai-assistant', icon: <Bot className="w-4 h-4" /> },
    { label: 'Notes Summarizer', to: '/ai-summarizer', icon: <Sparkles className="w-4 h-4" /> },
    { label: 'Location Directory', to: '/campus-map', icon: <Compass className="w-4 h-4" /> },
    { label: 'Lost & Found', to: '/lost-found', icon: <PackageSearch className="w-4 h-4" /> },
    { label: 'Career & Placements', to: '/placements', icon: <Briefcase className="w-4 h-4" /> },
  ];

  switch (role) {
    case 'student':
      return {
        primary: [
          { label: 'Student Overview', to: '/student/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { label: 'Academics & Marks', to: '/student/academics', icon: <GraduationCap className="w-4 h-4" /> },
          { label: 'Report Issue', to: '/student/complaints/new', icon: <MessageSquareWarning className="w-4 h-4" /> },
          { label: 'My Complaints', to: '/student/complaints', icon: <AlertTriangle className="w-4 h-4" /> },
          { label: 'Doubt Solver', to: '/doubts', icon: <HelpCircle className="w-4 h-4" /> },
          { label: 'Grievance Portal', to: '/grievances', icon: <ShieldAlert className="w-4 h-4" /> },
          { label: 'Notifications', to: '/student/notifications', icon: <Bell className="w-4 h-4" /> },
        ],
        campus: campusCommon,
      };
    case 'faculty':
      return {
        primary: [
          { label: 'Faculty Overview', to: '/faculty-portal/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { label: 'Manage Attendance', to: '/faculty-portal/attendance', icon: <CheckSquare className="w-4 h-4" /> },
          { label: 'Manage Marks', to: '/faculty-portal/marks', icon: <FileText className="w-4 h-4" /> },
          { label: 'Upload Study Notes', to: '/faculty-portal/notes', icon: <BookOpen className="w-4 h-4" /> },
          { label: 'Doubt Responses', to: '/faculty-portal/doubts', icon: <HelpCircle className="w-4 h-4" /> },
          { label: 'Announcements', to: '/faculty-portal/announcements', icon: <Calendar className="w-4 h-4" /> },
        ],
        campus: campusCommon,
      };
    case 'staff':
      return {
        primary: [
          { label: 'Staff Overview', to: '/staff/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { label: 'Assigned Tasks', to: '/staff/tasks', icon: <Wrench className="w-4 h-4" /> },
          { label: 'Notifications', to: '/student/notifications', icon: <Bell className="w-4 h-4" /> },
        ],
        campus: campusCommon.slice(1, 7),
      };
    case 'admin':
      return {
        primary: [
          { label: 'Admin Command', to: '/admin/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
          { label: 'Complaints Triage', to: '/admin/complaints', icon: <AlertTriangle className="w-4 h-4" /> },
          { label: '3D Building Twin', to: '/admin/campus', icon: <Compass className="w-4 h-4" /> },
          { label: 'Users & Staff', to: '/admin/users', icon: <Users className="w-4 h-4" /> },
          { label: 'Departments', to: '/admin/departments', icon: <Layers className="w-4 h-4" /> },
          { label: 'Academic Control', to: '/admin/academics', icon: <GraduationCap className="w-4 h-4" /> },
          { label: 'Facility Manager', to: '/admin/facilities', icon: <Building2 className="w-4 h-4" /> },
          { label: 'Events & Notices', to: '/admin/events', icon: <Calendar className="w-4 h-4" /> },
          { label: 'Feedback Moderation', to: '/admin/moderation', icon: <ShieldAlert className="w-4 h-4" /> },
          { label: 'Grievance Desk', to: '/admin/grievances', icon: <MessageSquareWarning className="w-4 h-4" /> },
          { label: 'Analytics & Reports', to: '/admin/analytics', icon: <BarChart3 className="w-4 h-4" /> },
        ],
        campus: campusCommon.slice(0, 6),
      };
  }
}

export const DashboardLayout: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => {
  const { user, notifications, isDemoMode, setSearchOpen, logout } = useCampus();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (!user) return null;

  const navGroups = getNavForRole(user.role);
  const unread = notifications.filter((n) => !n.isRead).length;

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#22D3EE]/25 to-[#8B5CF6]/30 border border-cyanx-400/40 flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-cyanx-400" />
          </div>
          <span className="font-display font-bold text-base text-white">
            CampusNexa.ai <span className="text-cyanx-400">AI</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-slate-400 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Card */}
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyanx-400/25 to-electric-600/40 border border-cyanx-400/40 flex items-center justify-center font-display font-bold text-cyanx-300 text-sm">
            {user.avatarInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
            <p className="text-[11px] text-slate-400 truncate">{user.department}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <RoleBadge role={user.role} />
          {user.studentRollNo && (
            <span className="text-[11px] font-mono text-slate-400">{user.studentRollNo}</span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-5">
        <div>
          <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Role Workspace
          </p>
          <div className="space-y-1">
            {navGroups.primary.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-[#2563EB]/25 to-[#22D3EE]/15 text-cyanx-300 border border-cyanx-400/30'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.label === 'Notifications' && unread > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-cyanx-400 text-[#060B17] text-[10px] font-bold">
                    {unread}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        <div>
          <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Campus Modules
          </p>
          <div className="space-y-1">
            {navGroups.campus.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-cyanx-400/15 text-cyanx-300 border border-cyanx-400/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="p-3 border-t border-slate-800/80 space-y-1">
        <Link
          to="/profile"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/5"
        >
          <UserCircle className="w-4 h-4" /> Profile & ID
        </Link>
        <Link
          to="/settings"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-300 hover:text-white hover:bg-white/5"
        >
          <Settings className="w-4 h-4" /> Settings
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/');
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#060B17]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-800/80 bg-[#080F20] sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-72 bg-[#080F20] border-r border-slate-800 h-full"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-800/75 bg-[#060B17]/85 backdrop-blur-xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#0F1B34] border border-slate-700 text-slate-200"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-base sm:text-lg text-white truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-400 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isDemoMode && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-iris-500/15 text-iris-400 border border-iris-400/30">
                <Sparkles className="w-3 h-3" /> Demo Mode
              </span>
            )}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-xl bg-[#0F1B34] border border-slate-700/70 text-slate-300 hover:text-cyanx-300"
              aria-label="Quick Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <Link
              to="/student/notifications"
              className="relative p-2 rounded-xl bg-[#0F1B34] border border-slate-700/70 text-slate-300 hover:text-cyanx-300"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-cyanx-400 text-[#060B17] text-[10px] font-bold flex items-center justify-center">
                  {unread}
                </span>
              )}
            </Link>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F1B34] border border-slate-700/70 text-xs font-medium text-slate-300 hover:text-white"
            >
              <Home className="w-3.5 h-3.5 text-cyanx-400" /> Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
