import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { campusService } from '@/services/campusService';
import type {
  Announcement,
  AssignmentItem,
  AttendanceRecord,
  CampusEvent,
  CampusStructure,
  ChatMessage,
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
  LibraryCategory,
  LostFoundItem,
  MarkRecord,
  MaterialType,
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

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface CampusContextValue {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  users: UserProfile[];
  departments: Department[];
  subjects: Subject[];
  marks: MarkRecord[];
  attendance: AttendanceRecord[];
  timetable: TimetableEntry[];
  assignments: AssignmentItem[];
  exams: ExamScheduleItem[];
  facilities: Facility[];
  faculty: FacultyProfile[];
  publicFeedback: PublicFacultyFeedback[];
  allFeedbackAdmin: FacultyFeedback[];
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
  toasts: ToastMessage[];
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  aiMessages: ChatMessage[];
  setAiMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
    studentRollNo?: string;
    semester?: number;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  createComplaint: (input: {
    title: string;
    category: ComplaintCategory;
    description: string;
    building: string;
    floor: string;
    roomNumber: string;
    priority: ComplaintPriority;
    photoUrl?: string;
  }) => Promise<Complaint>;
  updateComplaint: (
    complaintId: string,
    patch: { status: ComplaintStatus; note: string; assignedStaffId?: string; resolutionNotes?: string }
  ) => Promise<void>;
  submitFeedback: (input: {
    facultyId: string;
    subjectName: string;
    teachingQuality: number;
    explanationQuality: number;
    doubtSolving: number;
    punctuality: number;
    overallExperience: number;
    writtenFeedback: string;
  }) => Promise<void>;
  moderateFeedback: (feedbackId: string, status: 'Approved' | 'Flagged' | 'Hidden') => Promise<void>;
  updateMark: (
    markId: string,
    values: { internalMarks: number; practicalMarks: number; externalMarks: number }
  ) => Promise<void>;
  updateAttendance: (
    attendanceId: string,
    values: { attendedClasses: number; totalClasses: number }
  ) => Promise<void>;
  toggleAssignmentSubmission: (assignmentId: string) => Promise<void>;
  uploadStudyMaterial: (input: {
    title: string;
    category: LibraryCategory;
    materialType: MaterialType;
    subjectName: string;
    semester: number;
    unitLabel: string;
    description: string;
    contentText: string;
    fileDataUrl?: string;
    fileName?: string;
  }) => Promise<void>;
  incrementMaterialDownload: (materialId: string) => Promise<void>;
  deleteStudyMaterial: (materialId: string) => Promise<void>;
  createDoubt: (input: {
    subjectName: string;
    title: string;
    question: string;
    facultyId?: string;
    attachmentName?: string;
    attachmentDataUrl?: string;
    aiExplanation?: string;
  }) => Promise<StudentDoubt>;
  respondToDoubt: (doubtId: string, response: string) => Promise<void>;
  routeDoubtToFaculty: (doubtId: string, facultyId: string) => Promise<void>;
  saveAnnouncement: (input: {
    id?: string;
    title: string;
    category: Announcement['category'];
    content: string;
    isPinned: boolean;
  }) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  saveEvent: (input: {
    id?: string;
    title: string;
    category: CampusEvent['category'];
    description: string;
    date: string;
    venue: string;
    organizer: string;
    registrationOpen: boolean;
  }) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  toggleEventRegistration: (eventId: string) => Promise<void>;
  createLostFoundItem: (input: Omit<LostFoundItem, 'id' | 'status' | 'reportedBy' | 'createdAt'>) => Promise<void>;
  markLostFoundClaimed: (itemId: string) => Promise<void>;
  togglePlacementAction: (placementId: string, action: 'bookmark' | 'apply') => Promise<void>;
  submitGrievance: (input: { category: Grievance['category']; subject: string; details: string }) => Promise<void>;
  updateGrievance: (
    grievanceId: string,
    patch: { status: Grievance['status']; adminResolution: string }
  ) => Promise<void>;
  saveFacility: (input: Omit<Facility, 'id'> & { id?: string }) => Promise<void>;
  deleteFacility: (id: string) => Promise<void>;
  saveDepartment: (input: Omit<Department, 'id'> & { id?: string }) => Promise<void>;
  toggleUserActive: (userId: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  resetDemo: () => Promise<void>;
}

const CampusContext = createContext<CampusContextValue | undefined>(undefined);

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'ai-welcome',
    role: 'assistant',
    mode: 'demo',
    timestamp: new Date().toISOString(),
    content:
      'Welcome to **CampusNexa.ai**! Ask me about academic concepts (e.g. *Raft consensus*, *Transformers*, *B+ Trees*), campus facilities, faculty office hours, exam notices, or how to file a maintenance issue.',
  },
];

export const CampusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [marks, setMarks] = useState<MarkRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [timetable, setTimetable] = useState<TimetableEntry[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [exams, setExams] = useState<ExamScheduleItem[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [faculty, setFaculty] = useState<FacultyProfile[]>([]);
  const [publicFeedback, setPublicFeedback] = useState<PublicFacultyFeedback[]>([]);
  const [allFeedbackAdmin, setAllFeedbackAdmin] = useState<FacultyFeedback[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [studyMaterials, setStudyMaterials] = useState<StudyMaterial[]>([]);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [doubts, setDoubts] = useState<StudentDoubt[]>([]);
  const [lostFound, setLostFound] = useState<LostFoundItem[]>([]);
  const [placements, setPlacements] = useState<PlacementOpportunity[]>([]);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [structures, setStructures] = useState<CampusStructure[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>(INITIAL_CHAT);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadSnapshot = useCallback(async (activeUser: UserProfile | null) => {
    const snap = await campusService.getSnapshot(activeUser);
    setUsers(snap.users);
    setDepartments(snap.departments);
    setSubjects(snap.subjects);
    setMarks(snap.marks);
    setAttendance(snap.attendance);
    setTimetable(snap.timetable);
    setAssignments(snap.assignments);
    setExams(snap.exams);
    setFacilities(snap.facilities);
    setFaculty(snap.faculty);
    setPublicFeedback(snap.publicFeedback);
    setAllFeedbackAdmin(snap.allFeedbackAdmin);
    setComplaints(snap.complaints);
    setStudyMaterials(snap.studyMaterials);
    setEvents(snap.events);
    setAnnouncements(snap.announcements);
    setDoubts(snap.doubts);
    setLostFound(snap.lostFound);
    setPlacements(snap.placements);
    setGrievances(snap.grievances);
    setNotifications(snap.notifications);
    setStructures(snap.structures);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const restored = await campusService.restoreSession();
        if (!active) return;
        setUser(restored);
        await loadSnapshot(restored);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadSnapshot]);

  const refresh = useCallback(async () => {
    await loadSnapshot(user);
  }, [loadSnapshot, user]);

  const login = useCallback(
    async (email: string, password: string) => {
      const signedIn = await campusService.login(email, password);
      setUser(signedIn);
      await loadSnapshot(signedIn);
      addToast({ type: 'success', title: `Welcome back, ${signedIn.fullName}`, message: `Signed in as ${signedIn.role.toUpperCase()}` });
      return signedIn;
    },
    [addToast, loadSnapshot]
  );

  const register = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      role: UserRole;
      department: string;
      studentRollNo?: string;
      semester?: number;
    }) => {
      const created = await campusService.register(input);
      setUser(created);
      await loadSnapshot(created);
      addToast({ type: 'success', title: 'Account Created', message: `Welcome to CampusNexa.ai, ${created.fullName}` });
      return created;
    },
    [addToast, loadSnapshot]
  );

  const logout = useCallback(async () => {
    await campusService.logout();
    setUser(null);
    await loadSnapshot(null);
    addToast({ type: 'info', title: 'Signed Out', message: 'Your session has been securely closed.' });
  }, [addToast, loadSnapshot]);

  const requireUser = useCallback(() => {
    if (!user) throw new Error('Please sign in first to perform this action.');
    return user;
  }, [user]);

  return (
    <CampusContext.Provider
      value={{
        user,
        loading,
        isDemoMode: campusService.isDemoMode,
        users,
        departments,
        subjects,
        marks,
        attendance,
        timetable,
        assignments,
        exams,
        facilities,
        faculty,
        publicFeedback,
        allFeedbackAdmin,
        complaints,
        studyMaterials,
        events,
        announcements,
        doubts,
        lostFound,
        placements,
        grievances,
        notifications,
        structures,
        toasts,
        searchOpen,
        setSearchOpen,
        aiDrawerOpen,
        setAiDrawerOpen,
        aiMessages,
        setAiMessages,
        addToast,
        dismissToast,
        refresh,
        login,
        register,
        logout,
        createComplaint: async (input) => {
          const activeUser = requireUser();
          const created = await campusService.createComplaint(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: `Ticket ${created.ticketCode} Created`, message: 'Campus Operations has been notified.' });
          return created;
        },
        updateComplaint: async (complaintId, patch) => {
          const activeUser = requireUser();
          await campusService.updateComplaint(activeUser, complaintId, patch);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: `Complaint Updated to ${patch.status}` });
        },
        submitFeedback: async (input) => {
          const activeUser = requireUser();
          const saved = await campusService.submitFeedback(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({
            type: saved.moderationStatus === 'Flagged' ? 'info' : 'success',
            title: saved.moderationStatus === 'Flagged' ? 'Feedback Queued for Moderation' : 'Verified Feedback Published',
            message: 'Your identity remains strictly private.',
          });
        },
        moderateFeedback: async (feedbackId, status) => {
          const activeUser = requireUser();
          await campusService.moderateFeedback(activeUser, feedbackId, status);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: `Feedback marked ${status}` });
        },
        updateMark: async (markId, values) => {
          const activeUser = requireUser();
          await campusService.updateMark(activeUser, markId, values);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Official Marks Updated' });
        },
        updateAttendance: async (attendanceId, values) => {
          const activeUser = requireUser();
          await campusService.updateAttendance(activeUser, attendanceId, values);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Attendance Record Updated' });
        },
        toggleAssignmentSubmission: async (assignmentId) => {
          const activeUser = requireUser();
          await campusService.toggleAssignmentSubmission(activeUser, assignmentId);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Assignment Status Updated' });
        },
        uploadStudyMaterial: async (input) => {
          const activeUser = requireUser();
          await campusService.uploadStudyMaterial(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Study Material Published', message: input.title });
        },
        incrementMaterialDownload: async (materialId) => {
          await campusService.incrementMaterialDownload(materialId);
          await loadSnapshot(user);
        },
        deleteStudyMaterial: async (materialId) => {
          const activeUser = requireUser();
          await campusService.deleteStudyMaterial(activeUser, materialId);
          await loadSnapshot(activeUser);
          addToast({ type: 'info', title: 'Study Material Removed' });
        },
        createDoubt: async (input) => {
          const activeUser = requireUser();
          const created = await campusService.createDoubt(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Academic Doubt Logged' });
          return created;
        },
        respondToDoubt: async (doubtId, response) => {
          const activeUser = requireUser();
          await campusService.respondToDoubt(activeUser, doubtId, response);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Doubt Response Sent' });
        },
        routeDoubtToFaculty: async (doubtId, facultyId) => {
          const activeUser = requireUser();
          await campusService.routeDoubtToFaculty(activeUser, doubtId, facultyId);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Doubt Routed to Faculty' });
        },
        saveAnnouncement: async (input) => {
          const activeUser = requireUser();
          await campusService.saveAnnouncement(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: input.id ? 'Announcement Updated' : 'Announcement Published' });
        },
        deleteAnnouncement: async (id) => {
          const activeUser = requireUser();
          await campusService.deleteAnnouncement(activeUser, id);
          await loadSnapshot(activeUser);
          addToast({ type: 'info', title: 'Announcement Deleted' });
        },
        saveEvent: async (input) => {
          const activeUser = requireUser();
          await campusService.saveEvent(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: input.id ? 'Event Updated' : 'Event Created' });
        },
        deleteEvent: async (id) => {
          const activeUser = requireUser();
          await campusService.deleteEvent(activeUser, id);
          await loadSnapshot(activeUser);
          addToast({ type: 'info', title: 'Event Removed' });
        },
        toggleEventRegistration: async (eventId) => {
          const activeUser = requireUser();
          await campusService.toggleEventRegistration(activeUser, eventId);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Event RSVP Updated' });
        },
        createLostFoundItem: async (input) => {
          const activeUser = requireUser();
          await campusService.createLostFoundItem(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: `${input.itemType} Item Listed` });
        },
        markLostFoundClaimed: async (itemId) => {
          const activeUser = requireUser();
          await campusService.markLostFoundClaimed(activeUser, itemId);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Item Marked Claimed' });
        },
        togglePlacementAction: async (placementId, action) => {
          const activeUser = requireUser();
          await campusService.togglePlacementAction(activeUser, placementId, action);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: action === 'apply' ? 'Drive Application Toggled' : 'Drive Bookmark Updated' });
        },
        submitGrievance: async (input) => {
          const activeUser = requireUser();
          await campusService.submitGrievance(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Confidential Grievance Submitted' });
        },
        updateGrievance: async (grievanceId, patch) => {
          const activeUser = requireUser();
          await campusService.updateGrievance(activeUser, grievanceId, patch);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Grievance Status Updated' });
        },
        saveFacility: async (input) => {
          const activeUser = requireUser();
          await campusService.saveFacility(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Facility Saved' });
        },
        deleteFacility: async (id) => {
          const activeUser = requireUser();
          await campusService.deleteFacility(activeUser, id);
          await loadSnapshot(activeUser);
          addToast({ type: 'info', title: 'Facility Removed' });
        },
        saveDepartment: async (input) => {
          const activeUser = requireUser();
          await campusService.saveDepartment(activeUser, input);
          await loadSnapshot(activeUser);
          addToast({ type: 'success', title: 'Department Saved' });
        },
        toggleUserActive: async (userId) => {
          const activeUser = requireUser();
          await campusService.toggleUserActive(activeUser, userId);
          await loadSnapshot(activeUser);
          addToast({ type: 'info', title: 'User Access Status Toggled' });
        },
        markNotificationRead: async (id) => {
          const activeUser = requireUser();
          await campusService.markNotificationRead(activeUser, id);
          await loadSnapshot(activeUser);
        },
        markAllNotificationsRead: async () => {
          const activeUser = requireUser();
          await campusService.markAllNotificationsRead(activeUser);
          await loadSnapshot(activeUser);
          addToast({ type: 'info', title: 'All Notifications Marked Read' });
        },
        resetDemo: async () => {
          await campusService.resetDemo();
          const restored = await campusService.restoreSession();
          setUser(restored);
          await loadSnapshot(restored);
          addToast({ type: 'info', title: 'Demo Data Reset to Clean State' });
        },
      }}
    >
      {children}
    </CampusContext.Provider>
  );
};

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
