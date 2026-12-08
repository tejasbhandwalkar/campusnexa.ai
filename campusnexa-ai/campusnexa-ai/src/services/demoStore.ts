import {
  CAMPUS_STRUCTURES,
  DEMO_USERS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_COMPLAINTS,
  INITIAL_DEPARTMENTS,
  INITIAL_DOUBTS,
  INITIAL_EVENTS,
  INITIAL_EXAMS,
  INITIAL_FACILITIES,
  INITIAL_FACULTY,
  INITIAL_FACULTY_FEEDBACK,
  INITIAL_GRIEVANCES,
  INITIAL_LOST_FOUND,
  INITIAL_MARKS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLACEMENTS,
  INITIAL_STUDY_MATERIALS,
  INITIAL_SUBJECTS,
  INITIAL_TIMETABLE,
} from '@/data/demoSeed';
import type {
  Announcement,
  AssignmentItem,
  AttendanceRecord,
  CampusEvent,
  CampusStructure,
  Complaint,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintStatus,
  Department,
  ExamScheduleItem,
  Facility,
  FacultyFeedback,
  FacultyProfile,
  Grievance,
  LostFoundItem,
  MarkRecord,
  NotificationItem,
  PlacementOpportunity,
  PublicFacultyFeedback,
  StudentDoubt,
  StudyMaterial,
  Subject,
  TimetableEntry,
  UserProfile,
  UserRole,
} from '@/types/campus';
import { checkFeedbackModeration, computeGrade } from '@/utils/formatters';

export interface CampusDbState {
  users: UserProfile[];
  passwords: Record<string, string>;
  departments: Department[];
  subjects: Subject[];
  marks: MarkRecord[];
  attendance: AttendanceRecord[];
  timetable: TimetableEntry[];
  assignments: AssignmentItem[];
  exams: ExamScheduleItem[];
  facilities: Facility[];
  faculty: FacultyProfile[];
  feedback: FacultyFeedback[];
  complaints: Complaint[];
  studyMaterials: StudyMaterial[];
  events: CampusEvent[];
  announcements: Announcement[];
  doubts: StudentDoubt[];
  lostFound: LostFoundItem[];
  placements: PlacementOpportunity[];
  grievances: Grievance[];
  notifications: NotificationItem[];
  structures: CampusStructure[];
}

const STORAGE_KEY = 'campusnexa_ai_state_v1';
const SESSION_KEY = 'campusnexa_ai_session_user_id_v1';

let memoryFallback: CampusDbState | null = null;

function createSeedState(): CampusDbState {
  const passwords: Record<string, string> = {};
  for (const cred of DEMO_USERS) {
    passwords[cred.user.email.toLowerCase()] = cred.password;
  }

  return {
    users: DEMO_USERS.map((item) => ({ ...item.user })),
    passwords,
    departments: structuredClone(INITIAL_DEPARTMENTS),
    subjects: structuredClone(INITIAL_SUBJECTS),
    marks: structuredClone(INITIAL_MARKS),
    attendance: structuredClone(INITIAL_ATTENDANCE),
    timetable: structuredClone(INITIAL_TIMETABLE),
    assignments: structuredClone(INITIAL_ASSIGNMENTS),
    exams: structuredClone(INITIAL_EXAMS),
    facilities: structuredClone(INITIAL_FACILITIES),
    faculty: structuredClone(INITIAL_FACULTY),
    feedback: structuredClone(INITIAL_FACULTY_FEEDBACK),
    complaints: structuredClone(INITIAL_COMPLAINTS),
    studyMaterials: structuredClone(INITIAL_STUDY_MATERIALS),
    events: structuredClone(INITIAL_EVENTS),
    announcements: structuredClone(INITIAL_ANNOUNCEMENTS),
    doubts: structuredClone(INITIAL_DOUBTS),
    lostFound: structuredClone(INITIAL_LOST_FOUND),
    placements: structuredClone(INITIAL_PLACEMENTS),
    grievances: structuredClone(INITIAL_GRIEVANCES),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    structures: structuredClone(CAMPUS_STRUCTURES),
  };
}

export function loadDemoState(): CampusDbState {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as CampusDbState;
      }
      const seeded = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
  } catch {
    // Fallback to in-memory state when localStorage is unavailable
  }
  if (!memoryFallback) {
    memoryFallback = createSeedState();
  }
  return memoryFallback;
}

export function saveDemoState(state: CampusDbState): void {
  memoryFallback = state;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore quota errors cleanly
  }
}

export function resetDemoState(): CampusDbState {
  const seeded = createSeedState();
  saveDemoState(seeded);
  return seeded;
}

export function getSavedDemoSessionUserId(): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(SESSION_KEY);
    }
  } catch {
    return null;
  }
  return null;
}

export function setSavedDemoSessionUserId(userId: string | null): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (userId) window.localStorage.setItem(SESSION_KEY, userId);
      else window.localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function pushNotification(
  state: CampusDbState,
  payload: Omit<NotificationItem, 'id' | 'isRead' | 'createdAt'>
): void {
  state.notifications.unshift({
    id: makeId('notif'),
    isRead: false,
    createdAt: new Date().toISOString(),
    ...payload,
  });
}

// Privacy-enforced selectors
export function selectMarksForUser(state: CampusDbState, user: UserProfile | null): MarkRecord[] {
  if (!user) return [];
  if (user.role === 'student') {
    return state.marks.filter((m) => m.studentId === user.id);
  }
  if (user.role === 'faculty' || user.role === 'admin') {
    return state.marks;
  }
  return [];
}

export function selectAttendanceForUser(state: CampusDbState, user: UserProfile | null): AttendanceRecord[] {
  if (!user) return [];
  if (user.role === 'student') {
    return state.attendance.filter((a) => a.studentId === user.id);
  }
  if (user.role === 'faculty' || user.role === 'admin') {
    return state.attendance;
  }
  return [];
}

export function selectComplaintsForUser(state: CampusDbState, user: UserProfile | null): Complaint[] {
  if (!user) return [];
  if (user.role === 'admin') return state.complaints;
  if (user.role === 'staff') {
    return state.complaints.filter((c) => c.assignedStaffId === user.id);
  }
  return state.complaints.filter((c) => c.reporterId === user.id);
}

export function selectGrievancesForUser(state: CampusDbState, user: UserProfile | null): Grievance[] {
  if (!user) return [];
  if (user.role === 'admin') return state.grievances;
  if (user.role === 'student') return state.grievances.filter((g) => g.studentId === user.id);
  return [];
}

export function selectDoubtsForUser(state: CampusDbState, user: UserProfile | null): StudentDoubt[] {
  if (!user) return [];
  if (user.role === 'student') return state.doubts.filter((d) => d.studentId === user.id);
  if (user.role === 'faculty' || user.role === 'admin') return state.doubts;
  return [];
}

export function selectPublicFeedback(state: CampusDbState, facultyId?: string): PublicFacultyFeedback[] {
  return state.feedback
    .filter((f) => f.moderationStatus === 'Approved' && (!facultyId || f.facultyId === facultyId))
    .map((f) => ({
      id: f.id,
      facultyId: f.facultyId,
      subjectName: f.subjectName,
      teachingQuality: f.teachingQuality,
      explanationQuality: f.explanationQuality,
      doubtSolving: f.doubtSolving,
      punctuality: f.punctuality,
      overallExperience: f.overallExperience,
      writtenFeedback: f.writtenFeedback,
      createdAt: f.createdAt,
      verifiedLabel: 'Verified Course Student (Identity Protected)',
    }));
}

// Mutations with business rules & notifications
export function createComplaintInState(
  state: CampusDbState,
  reporter: UserProfile,
  input: {
    title: string;
    category: ComplaintCategory;
    description: string;
    building: string;
    floor: string;
    roomNumber: string;
    priority: ComplaintPriority;
    photoUrl?: string;
  }
): Complaint {
  const nextNumber = 1050 + state.complaints.length;
  const now = new Date().toISOString();
  const complaint: Complaint = {
    id: makeId('cmp'),
    ticketCode: `CNX-${nextNumber}`,
    title: input.title.trim(),
    category: input.category,
    description: input.description.trim(),
    building: input.building.trim(),
    floor: input.floor.trim(),
    roomNumber: input.roomNumber.trim(),
    priority: input.priority,
    status: 'Submitted',
    photoUrl: input.photoUrl,
    reporterId: reporter.id,
    reporterName: reporter.fullName,
    history: [
      {
        id: makeId('cu'),
        status: 'Submitted',
        note: 'Complaint submitted and queued for Campus Operations triage.',
        actorName: reporter.fullName,
        timestamp: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  state.complaints.unshift(complaint);

  // Notify admins
  for (const adminUser of state.users.filter((u) => u.role === 'admin')) {
    pushNotification(state, {
      userId: adminUser.id,
      title: `New ${complaint.priority} Complaint: ${complaint.ticketCode}`,
      message: `${complaint.title} (${complaint.building}, ${complaint.roomNumber})`,
      category: 'Complaint',
      linkPath: `/admin/complaints/${complaint.id}`,
    });
  }

  return complaint;
}

export function updateComplaintWorkflowInState(
  state: CampusDbState,
  actor: UserProfile,
  complaintId: string,
  patch: {
    status: ComplaintStatus;
    note: string;
    assignedStaffId?: string;
    resolutionNotes?: string;
  }
): Complaint {
  const complaint = state.complaints.find((c) => c.id === complaintId);
  if (!complaint) {
    throw new Error('Complaint record not found.');
  }

  if (actor.role === 'staff' && complaint.assignedStaffId !== actor.id) {
    throw new Error('Maintenance staff can only update tasks assigned to them.');
  }
  if (actor.role === 'student' || actor.role === 'faculty') {
    throw new Error('Insufficient permissions to update complaint status.');
  }

  const now = new Date().toISOString();

  if (patch.assignedStaffId) {
    const staffMember = state.users.find((u) => u.id === patch.assignedStaffId && u.role === 'staff');
    if (staffMember) {
      complaint.assignedStaffId = staffMember.id;
      complaint.assignedStaffName = staffMember.fullName;
      complaint.assignedDepartment = staffMember.department;
      pushNotification(state, {
        userId: staffMember.id,
        title: `Task Assigned: ${complaint.ticketCode}`,
        message: `${complaint.title} • ${complaint.building} (${complaint.roomNumber})`,
        category: 'Complaint',
        linkPath: `/staff/tasks/${complaint.id}`,
      });
    }
  }

  complaint.status = patch.status;
  if (patch.resolutionNotes) {
    complaint.resolutionNotes = patch.resolutionNotes.trim();
  }
  complaint.updatedAt = now;
  complaint.history.push({
    id: makeId('cu'),
    status: patch.status,
    note: patch.note.trim() || `Status updated to ${patch.status}`,
    actorName: actor.fullName,
    timestamp: now,
  });

  // Notify reporter of progress
  pushNotification(state, {
    userId: complaint.reporterId,
    title: `Complaint ${complaint.ticketCode}: ${patch.status}`,
    message: patch.note.trim() || `Your complaint "${complaint.title}" is now ${patch.status}.`,
    category: 'Complaint',
    linkPath: `/student/complaints/${complaint.id}`,
  });

  return complaint;
}

export function submitFacultyFeedbackInState(
  state: CampusDbState,
  student: UserProfile,
  input: {
    facultyId: string;
    subjectName: string;
    teachingQuality: number;
    explanationQuality: number;
    doubtSolving: number;
    punctuality: number;
    overallExperience: number;
    writtenFeedback: string;
  }
): FacultyFeedback {
  if (student.role !== 'student') {
    throw new Error('Only authenticated students can submit verified faculty feedback.');
  }

  const alreadyRated = state.feedback.some(
    (f) =>
      f.studentId === student.id &&
      f.facultyId === input.facultyId &&
      f.subjectName.toLowerCase() === input.subjectName.toLowerCase()
  );

  if (alreadyRated) {
    throw new Error('You have already submitted a verified rating for this faculty member and course.');
  }

  const moderation = checkFeedbackModeration(input.writtenFeedback);
  if (!moderation.allowed) {
    throw new Error(moderation.reason || 'Feedback failed moderation check.');
  }

  const record: FacultyFeedback = {
    id: makeId('fb'),
    facultyId: input.facultyId,
    studentId: student.id,
    subjectName: input.subjectName,
    teachingQuality: input.teachingQuality,
    explanationQuality: input.explanationQuality,
    doubtSolving: input.doubtSolving,
    punctuality: input.punctuality,
    overallExperience: input.overallExperience,
    writtenFeedback: input.writtenFeedback.trim(),
    moderationStatus: moderation.flagged ? 'Flagged' : 'Approved',
    flaggedReason: moderation.reason,
    createdAt: new Date().toISOString(),
  };

  state.feedback.unshift(record);
  return record;
}

export function updateStudentMarkInState(
  state: CampusDbState,
  actor: UserProfile,
  markId: string,
  values: { internalMarks: number; practicalMarks: number; externalMarks: number }
): MarkRecord {
  if (actor.role !== 'faculty' && actor.role !== 'admin') {
    throw new Error('Only authorized faculty or administrators can modify official marks.');
  }

  const record = state.marks.find((m) => m.id === markId);
  if (!record) throw new Error('Mark record not found.');

  const internal = Math.min(30, Math.max(0, Number(values.internalMarks)));
  const practical = Math.min(20, Math.max(0, Number(values.practicalMarks)));
  const external = Math.min(50, Math.max(0, Number(values.externalMarks)));
  const total = internal + practical + external;

  record.internalMarks = internal;
  record.practicalMarks = practical;
  record.externalMarks = external;
  record.grade = computeGrade(total);
  record.updatedAt = new Date().toISOString();

  pushNotification(state, {
    userId: record.studentId,
    title: `Marks Updated: ${record.subjectCode}`,
    message: `${record.subjectName} total updated to ${total}/100 (Grade ${record.grade}).`,
    category: 'Academic',
    linkPath: '/student/academics',
  });

  return record;
}

export function updateStudentAttendanceInState(
  state: CampusDbState,
  actor: UserProfile,
  attendanceId: string,
  values: { attendedClasses: number; totalClasses: number }
): AttendanceRecord {
  if (actor.role !== 'faculty' && actor.role !== 'admin') {
    throw new Error('Only authorized faculty or administrators can update official attendance.');
  }
  const record = state.attendance.find((a) => a.id === attendanceId);
  if (!record) throw new Error('Attendance record not found.');

  const total = Math.max(1, Math.round(values.totalClasses));
  const attended = Math.min(total, Math.max(0, Math.round(values.attendedClasses)));
  record.attendedClasses = attended;
  record.totalClasses = total;
  record.updatedAt = new Date().toISOString();

  const pct = Math.round((attended / total) * 100);
  if (pct < 75) {
    pushNotification(state, {
      userId: record.studentId,
      title: `Low Attendance Alert: ${record.subjectCode} (${pct}%)`,
      message: `${record.subjectName} attendance fell below 75%. Please contact your subject faculty.`,
      category: 'Attendance',
      linkPath: '/student/academics',
    });
  }

  return record;
}

export function createUserAccountInState(
  state: CampusDbState,
  input: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
    studentRollNo?: string;
    semester?: number;
  }
): UserProfile {
  const emailLower = input.email.trim().toLowerCase();
  if (state.users.some((u) => u.email.toLowerCase() === emailLower)) {
    throw new Error('An account with this email already exists.');
  }

  const initials = input.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const newUser: UserProfile = {
    id: makeId(input.role),
    fullName: input.fullName.trim(),
    email: emailLower,
    role: input.role,
    department: input.department,
    avatarInitials: initials || 'U',
    phone: '+91-98450-00000',
    isActive: true,
    ...(input.role === 'student'
      ? {
          studentRollNo: input.studentRollNo || `CNX-2026-${Math.floor(100 + Math.random() * 899)}`,
          semester: input.semester || 6,
          section: 'A',
          cgpa: 8.5,
        }
      : {}),
    ...(input.role === 'faculty' ? { designation: 'Assistant Professor' } : {}),
    ...(input.role === 'staff' ? { staffSpecialty: 'Campus Maintenance Engineer' } : {}),
  };

  state.users.push(newUser);
  state.passwords[emailLower] = input.password;
  return newUser;
}
