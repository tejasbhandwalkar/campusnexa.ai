import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, KeyRound, Lock, Mail, Sparkles, UserPlus, Compass, Phone, RefreshCw, Shield, ShieldAlert, ShieldCheck, UserCircle } from 'lucide-react';
import { PublicLayout, getRoleHomeRoute, DashboardLayout, RoleBadge } from '@/components/AppComponents';
import { useCampus } from '@/context/CampusContext';
import { DEMO_USERS } from '@/data/demoSeed';
import { type UserRole } from '@/types/campus';

// --- src/pages/auth/LoginPage.tsx ---
export const LoginPage: React.FC = () => {
  const { login, isDemoMode } = useCampus();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const signedIn = await login(email, password);
      navigate(redirectFrom || getRoleHomeRoute(signedIn.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const quickDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    setBusy(true);
    try {
      const signedIn = await login(demoEmail, demoPassword);
      navigate(redirectFrom || getRoleHomeRoute(signedIn.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Login Card */}
          <div className="lg:col-span-6 glass-panel-elevated p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyanx-300 bg-cyanx-400/10 border border-cyanx-400/25 px-3 py-1 rounded-full">
                <GraduationCap className="w-3.5 h-3.5" /> Unified Role Authentication
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-white">Sign in to CampusNexa.ai</h1>
              <p className="text-sm text-slate-400">
                Access your Student, Faculty, Maintenance Staff, or Administrator portal.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs sm:text-sm text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="login-email">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@campusnexa.ai"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5" htmlFor="login-password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={busy} className="btn-primary w-full py-3">
                {busy ? 'Signing in...' : 'Sign In to Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-xs text-slate-400 text-center">
              New campus member?{' '}
              <Link to="/register" className="text-cyanx-300 hover:underline font-medium">
                Create an account →
              </Link>
            </p>
          </div>

          {/* Demo Role Credentials Card */}
          <div className="lg:col-span-6 glass-panel p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-cyanx-400" />
                  Role-Based Demo Access
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {isDemoMode
                    ? 'Local Demo Mode active with realistic sample institutional records persisted locally.'
                    : 'Use your registered Supabase credentials or seed accounts.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-iris-500/15 text-iris-400 border border-iris-400/30 shrink-0">
                <Sparkles className="w-3 h-3" /> 1-Click Login
              </span>
            </div>

            <div className="space-y-2.5">
              {DEMO_USERS.slice(0, 5).map((cred) => (
                <div
                  key={cred.user.id}
                  className="p-3.5 rounded-xl bg-[#080F20] border border-slate-800 hover:border-cyanx-400/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white">{cred.label}</p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">
                      {cred.user.email} • {cred.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => quickDemoLogin(cred.user.email, cred.password)}
                    className="btn-secondary py-1.5 px-3 text-xs shrink-0"
                  >
                    Login as {cred.user.role}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/auth/RegisterPage.tsx ---
export const RegisterPage: React.FC = () => {
  const { register, departments } = useCampus();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [department, setDepartment] = useState(departments[0]?.name || 'Computer Science & Engineering');
  const [studentRollNo, setStudentRollNo] = useState('');
  const [semester, setSemester] = useState(6);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const created = await register({
        fullName,
        email,
        password,
        role,
        department,
        studentRollNo: role === 'student' ? studentRollNo : undefined,
        semester: role === 'student' ? semester : undefined,
      });
      navigate(getRoleHomeRoute(created.role), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-14">
        <div className="glass-panel-elevated p-6 sm:p-8 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyanx-300 bg-cyanx-400/10 border border-cyanx-400/25 px-3 py-1 rounded-full mb-2">
              <UserPlus className="w-3.5 h-3.5" /> CampusNexa.ai Onboarding
            </div>
            <h1 className="font-display font-bold text-2xl text-white">Create Your Account</h1>
            <p className="text-sm text-slate-400 mt-1">Register a Student, Faculty, or Maintenance Staff profile.</p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kabir Deshpande"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kabir@campusnexa.ai"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="input-field">
                  <option value="student">Student</option>
                  <option value="faculty">Faculty / Professor</option>
                  <option value="staff">Maintenance Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Department</label>
                <select value={department} onChange={(e) => setDepartment(e.target.value)} className="input-field">
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {role === 'student' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Student Roll / ID</label>
                  <input
                    type="text"
                    value={studentRollNo}
                    onChange={(e) => setStudentRollNo(e.target.value)}
                    placeholder="CNX-2026-CSE-108"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Semester</label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="input-field"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Password (min 6 chars)</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a secure password"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3">
              {busy ? 'Creating Account...' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-xs text-slate-400 text-center">
            Already registered?{' '}
            <Link to="/login" className="text-cyanx-300 hover:underline font-medium">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};

// --- src/pages/shared/SharedPages.tsx ---
export const ProfilePage: React.FC = () => {
  const { user } = useCampus();
  if (!user) return null;

  return (
    <DashboardLayout title="Digital Campus Profile" subtitle="Verified institutional identity and role scope">
      <div className="max-w-2xl glass-panel-elevated p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyanx-400/30 to-electric-600/40 border border-cyanx-400/40 flex items-center justify-center font-display font-bold text-2xl text-cyanx-300">
            {user.avatarInitials}
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl text-white">{user.fullName}</h2>
            <p className="text-sm text-slate-300">{user.department}</p>
            <div className="mt-2 flex items-center gap-2">
              <RoleBadge role={user.role} />
              {user.studentRollNo && <span className="text-xs font-mono text-cyanx-300">{user.studentRollNo}</span>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
            <p className="text-xs text-slate-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-cyanx-400" /> Email</p>
            <p className="text-white font-medium">{user.email}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
            <p className="text-xs text-slate-400 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-cyanx-400" /> Phone</p>
            <p className="text-white font-medium">{user.phone}</p>
          </div>
          {user.semester && (
            <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
              <p className="text-xs text-slate-400">Semester &amp; Section</p>
              <p className="text-white font-medium">Semester {user.semester} • Section {user.section || 'A'}</p>
            </div>
          )}
          {user.hostelBlock && (
            <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
              <p className="text-xs text-slate-400">Residence</p>
              <p className="text-white font-medium">{user.hostelBlock}</p>
            </div>
          )}
          {user.designation && (
            <div className="p-4 rounded-xl bg-[#080F20] border border-slate-800 space-y-1">
              <p className="text-xs text-slate-400 flex items-center gap-1.5"><UserCircle className="w-3.5 h-3.5 text-iris-400" /> Designation</p>
              <p className="text-white font-medium">{user.designation}</p>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 flex items-center gap-2.5 text-xs text-emerald-200">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Your role access and private records are enforced by CampusNexa.ai RBAC and Row Level Security.</span>
        </div>
      </div>
    </DashboardLayout>
  );
};

export const SettingsPage: React.FC = () => {
  const { isDemoMode, resetDemo } = useCampus();

  return (
    <DashboardLayout title="Workspace Settings" subtitle="Environment configuration and local demo persistence controls">
      <div className="max-w-2xl space-y-6">
        <div className="glass-panel p-6 space-y-3">
          <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyanx-400" /> Data &amp; AI Environment Mode
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            {isDemoMode
              ? 'CampusNexa.ai is currently running in Local Demo Mode using sample institutional records stored in your browser localStorage.'
              : 'CampusNexa.ai is connected to your live Supabase PostgreSQL instance with Row Level Security enabled.'}
          </p>
          {isDemoMode && (
            <button type="button" onClick={resetDemo} className="btn-secondary text-xs">
              <RefreshCw className="w-4 h-4 text-cyanx-400" /> Reset Local Demo Data to Initial Seed
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export const UnauthorizedPage: React.FC = () => {
  const { user } = useCampus();

  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto" />
        <h1 className="font-display font-bold text-3xl text-white">Access Restricted</h1>
        <p className="text-sm text-slate-300">
          Your current account role does not have permission to view this portal section.
        </p>
        <div className="flex justify-center gap-3">
          <Link to={user ? getRoleHomeRoute(user.role) : '/login'} className="btn-primary">
            {user ? 'Return to My Dashboard' : 'Sign In'}
          </Link>
          <Link to="/" className="btn-secondary">Public Home</Link>
        </div>
      </div>
    </PublicLayout>
  );
};

export const NotFoundPage: React.FC = () => (
  <PublicLayout>
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <Compass className="w-12 h-12 text-cyanx-400 mx-auto" />
      <h1 className="font-display font-bold text-4xl text-white">404 — Page Not Found</h1>
      <p className="text-sm text-slate-400">
        The CampusNexa.ai route you requested does not exist or has moved.
      </p>
      <Link to="/" className="btn-primary inline-flex">Return to CampusNexa.ai Home</Link>
    </div>
  </PublicLayout>
);
