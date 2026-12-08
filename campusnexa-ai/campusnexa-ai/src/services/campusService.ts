import { isSupabaseConfigured, supabase } from '@/lib/supabaseClient';
import {
  createComplaintInState,
  createUserAccountInState,
  getSavedDemoSessionUserId,
  loadDemoState,
  makeId,
  pushNotification,
  resetDemoState,
  saveDemoState,
  selectAttendanceForUser,
  selectComplaintsForUser,
  selectDoubtsForUser,
  selectGrievancesForUser,
  selectMarksForUser,
  selectPublicFeedback,
  setSavedDemoSessionUserId,
  submitFacultyFeedbackInState,
  updateComplaintWorkflowInState,
  updateStudentAttendanceInState,
  updateStudentMarkInState,
  type CampusDbState,
} from '@/services/demoStore';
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

export interface CampusService {
  isDemoMode: boolean;
  restoreSession(): Promise<UserProfile | null>;
  login(email: string, password: string): Promise<UserProfile>;
  register(input: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
    studentRollNo?: string;
    semester?: number;
  }): Promise<UserProfile>;
  logout(): Promise<void>;
  getSnapshot(user: UserProfile | null): Promise<{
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
  }>;
  createComplaint(
    user: UserProfile,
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
  ): Promise<Complaint>;
  updateComplaint(
    actor: UserProfile,
    complaintId: string,
    patch: { status: ComplaintStatus; note: string; assignedStaffId?: string; resolutionNotes?: string }
  ): Promise<Complaint>;
  submitFeedback(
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
  ): Promise<FacultyFeedback>;
  moderateFeedback(admin: UserProfile, feedbackId: string, status: 'Approved' | 'Flagged' | 'Hidden'): Promise<void>;
  updateMark(
    actor: UserProfile,
    markId: string,
    values: { internalMarks: number; practicalMarks: number; externalMarks: number }
  ): Promise<MarkRecord>;
  updateAttendance(
    actor: UserProfile,
    attendanceId: string,
    values: { attendedClasses: number; totalClasses: number }
  ): Promise<AttendanceRecord>;
  toggleAssignmentSubmission(student: UserProfile, assignmentId: string): Promise<void>;
  uploadStudyMaterial(
    actor: UserProfile,
    input: {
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
    }
  ): Promise<StudyMaterial>;
  incrementMaterialDownload(materialId: string): Promise<void>;
  deleteStudyMaterial(actor: UserProfile, materialId: string): Promise<void>;
  createDoubt(
    student: UserProfile,
    input: {
      subjectName: string;
      title: string;
      question: string;
      facultyId?: string;
      attachmentName?: string;
      attachmentDataUrl?: string;
      aiExplanation?: string;
    }
  ): Promise<StudentDoubt>;
  respondToDoubt(actor: UserProfile, doubtId: string, response: string): Promise<StudentDoubt>;
  routeDoubtToFaculty(student: UserProfile, doubtId: string, facultyId: string): Promise<StudentDoubt>;
  saveAnnouncement(
    actor: UserProfile,
    input: { id?: string; title: string; category: Announcement['category']; content: string; isPinned: boolean }
  ): Promise<Announcement>;
  deleteAnnouncement(actor: UserProfile, id: string): Promise<void>;
  saveEvent(
    actor: UserProfile,
    input: {
      id?: string;
      title: string;
      category: CampusEvent['category'];
      description: string;
      date: string;
      venue: string;
      organizer: string;
      registrationOpen: boolean;
    }
  ): Promise<CampusEvent>;
  deleteEvent(actor: UserProfile, id: string): Promise<void>;
  toggleEventRegistration(user: UserProfile, eventId: string): Promise<void>;
  createLostFoundItem(
    user: UserProfile,
    input: Omit<LostFoundItem, 'id' | 'status' | 'reportedBy' | 'createdAt'>
  ): Promise<LostFoundItem>;
  markLostFoundClaimed(user: UserProfile, itemId: string): Promise<void>;
  togglePlacementAction(user: UserProfile, placementId: string, action: 'bookmark' | 'apply'): Promise<void>;
  submitGrievance(
    student: UserProfile,
    input: { category: Grievance['category']; subject: string; details: string }
  ): Promise<Grievance>;
  updateGrievance(
    admin: UserProfile,
    grievanceId: string,
    patch: { status: Grievance['status']; adminResolution: string }
  ): Promise<Grievance>;
  saveFacility(actor: UserProfile, input: Omit<Facility, 'id'> & { id?: string }): Promise<Facility>;
  deleteFacility(actor: UserProfile, id: string): Promise<void>;
  saveDepartment(actor: UserProfile, input: Omit<Department, 'id'> & { id?: string }): Promise<Department>;
  toggleUserActive(admin: UserProfile, userId: string): Promise<void>;
  markNotificationRead(user: UserProfile, notificationId: string): Promise<void>;
  markAllNotificationsRead(user: UserProfile): Promise<void>;
  resetDemo(): Promise<void>;
}

function getMutableState(): CampusDbState {
  return loadDemoState();
}

export const campusService: CampusService = {
  isDemoMode: !isSupabaseConfigured,

  async restoreSession(): Promise<UserProfile | null> {
    if (supabase) {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        if (profile) {
          return {
            id: profile.id,
            fullName: profile.full_name,
            email: profile.email,
            role: profile.role,
            department: profile.department_name,
            avatarInitials: profile.avatar_initials,
            phone: profile.phone || '',
            isActive: profile.is_active,
          };
        }
      }
      return null;
    }

    const savedId = getSavedDemoSessionUserId();
    if (!savedId) return null;
    const state = getMutableState();
    return state.users.find((u) => u.id === savedId) || null;
  },

  async login(email: string, password: string): Promise<UserProfile> {
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) throw new Error(error?.message || 'Invalid login credentials.');
      const { data: profile, error: pErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      if (pErr || !profile) throw new Error('User profile missing.');
      return {
        id: profile.id,
        fullName: profile.full_name,
        email: profile.email,
        role: profile.role,
        department: profile.department_name,
        avatarInitials: profile.avatar_initials,
        phone: profile.phone || '',
        isActive: profile.is_active,
      };
    }

    const state = getMutableState();
    const normalized = email.trim().toLowerCase();
    const user = state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user || state.passwords[normalized] !== password) {
      throw new Error('Invalid email or password. Use one of the demo role credentials or register.');
    }
    if (!user.isActive) {
      throw new Error('This account has been deactivated by an administrator.');
    }
    setSavedDemoSessionUserId(user.id);
    return user;
  },

  async register(input) {
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: input.email,
        password: input.password,
        options: {
          data: {
            full_name: input.fullName,
            role: input.role,
            department: input.department,
          },
        },
      });
      if (error || !data.user) throw new Error(error?.message || 'Registration failed.');
      const initials = input.fullName
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('');
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: input.fullName,
        email: input.email,
        role: input.role,
        department_name: input.department,
        avatar_initials: initials || 'U',
      });
      return {
        id: data.user.id,
        fullName: input.fullName,
        email: input.email,
        role: input.role,
        department: input.department,
        avatarInitials: initials || 'U',
        phone: '',
        isActive: true,
      };
    }

    const state = getMutableState();
    const user = createUserAccountInState(state, input);
    saveDemoState(state);
    setSavedDemoSessionUserId(user.id);
    return user;
  },

  async logout() {
    if (supabase) {
      await supabase.auth.signOut();
      return;
    }
    setSavedDemoSessionUserId(null);
  },

  async getSnapshot(user) {
    const state = getMutableState();
    return {
      users: user?.role === 'admin' ? state.users : user ? state.users.filter((u) => u.role === 'staff' || u.id === user.id) : [],
      departments: state.departments,
      subjects: state.subjects,
      marks: selectMarksForUser(state, user),
      attendance: selectAttendanceForUser(state, user),
      timetable: state.timetable,
      assignments: state.assignments,
      exams: state.exams,
      facilities: state.facilities,
      faculty: state.faculty,
      publicFeedback: selectPublicFeedback(state),
      allFeedbackAdmin: user?.role === 'admin' ? state.feedback : [],
      complaints: selectComplaintsForUser(state, user),
      studyMaterials: state.studyMaterials,
      events: state.events,
      announcements: state.announcements,
      doubts: selectDoubtsForUser(state, user),
      lostFound: state.lostFound,
      placements: state.placements,
      grievances: selectGrievancesForUser(state, user),
      notifications: user ? state.notifications.filter((n) => n.userId === user.id) : [],
      structures: state.structures,
    };
  },

  async createComplaint(user, input) {
    const state = getMutableState();
    const created = createComplaintInState(state, user, input);
    saveDemoState(state);
    return created;
  },

  async updateComplaint(actor, complaintId, patch) {
    const state = getMutableState();
    const updated = updateComplaintWorkflowInState(state, actor, complaintId, patch);
    saveDemoState(state);
    return updated;
  },

  async submitFeedback(student, input) {
    const state = getMutableState();
    const created = submitFacultyFeedbackInState(state, student, input);
    saveDemoState(state);
    return created;
  },

  async moderateFeedback(admin, feedbackId, status) {
    if (admin.role !== 'admin') throw new Error('Only administrators can moderate reviews.');
    const state = getMutableState();
    const fb = state.feedback.find((f) => f.id === feedbackId);
    if (fb) {
      fb.moderationStatus = status;
      saveDemoState(state);
    }
  },

  async updateMark(actor, markId, values) {
    const state = getMutableState();
    const updated = updateStudentMarkInState(state, actor, markId, values);
    saveDemoState(state);
    return updated;
  },

  async updateAttendance(actor, attendanceId, values) {
    const state = getMutableState();
    const updated = updateStudentAttendanceInState(state, actor, attendanceId, values);
    saveDemoState(state);
    return updated;
  },

  async toggleAssignmentSubmission(student, assignmentId) {
    if (student.role !== 'student') return;
    const state = getMutableState();
    const item = state.assignments.find((a) => a.id === assignmentId);
    if (!item) return;
    if (item.submittedByStudentIds.includes(student.id)) {
      item.submittedByStudentIds = item.submittedByStudentIds.filter((id) => id !== student.id);
    } else {
      item.submittedByStudentIds.push(student.id);
    }
    saveDemoState(state);
  },

  async uploadStudyMaterial(actor, input) {
    if (actor.role !== 'faculty' && actor.role !== 'admin') {
      throw new Error('Only faculty or administrators can upload official study materials.');
    }
    const state = getMutableState();
    const mat: StudyMaterial = {
      id: makeId('mat'),
      ...input,
      uploadedBy: actor.id,
      uploaderName: actor.fullName,
      downloads: 0,
      createdAt: new Date().toISOString(),
    };
    state.studyMaterials.unshift(mat);
    saveDemoState(state);
    return mat;
  },

  async incrementMaterialDownload(materialId) {
    const state = getMutableState();
    const mat = state.studyMaterials.find((m) => m.id === materialId);
    if (mat) {
      mat.downloads += 1;
      saveDemoState(state);
    }
  },

  async deleteStudyMaterial(actor, materialId) {
    if (actor.role !== 'faculty' && actor.role !== 'admin') {
      throw new Error('Only faculty or administrators can delete study materials.');
    }
    const state = getMutableState();
    state.studyMaterials = state.studyMaterials.filter((m) => m.id !== materialId);
    saveDemoState(state);
  },

  async createDoubt(student, input) {
    const state = getMutableState();
    const faculty = input.facultyId ? state.faculty.find((f) => f.id === input.facultyId) : undefined;
    const now = new Date().toISOString();
    const doubt: StudentDoubt = {
      id: makeId('dbt'),
      studentId: student.id,
      studentName: student.fullName,
      facultyId: faculty?.id,
      facultyName: faculty?.name,
      subjectName: input.subjectName,
      title: input.title.trim(),
      question: input.question.trim(),
      attachmentName: input.attachmentName,
      attachmentDataUrl: input.attachmentDataUrl,
      aiExplanation: input.aiExplanation,
      status: faculty ? 'Sent to Faculty' : input.aiExplanation ? 'AI Answered' : 'Open',
      createdAt: now,
      updatedAt: now,
    };
    state.doubts.unshift(doubt);

    if (faculty?.userId) {
      pushNotification(state, {
        userId: faculty.userId,
        title: `New Student Doubt: ${input.subjectName}`,
        message: input.title,
        category: 'Doubt',
        linkPath: '/faculty-portal/doubts',
      });
    }
    saveDemoState(state);
    return doubt;
  },

  async respondToDoubt(actor, doubtId, response) {
    if (actor.role !== 'faculty' && actor.role !== 'admin') {
      throw new Error('Only faculty members can submit official doubt responses.');
    }
    const state = getMutableState();
    const doubt = state.doubts.find((d) => d.id === doubtId);
    if (!doubt) throw new Error('Doubt not found.');
    doubt.facultyResponse = response.trim();
    doubt.facultyName = actor.fullName;
    doubt.status = 'Resolved';
    doubt.updatedAt = new Date().toISOString();

    pushNotification(state, {
      userId: doubt.studentId,
      title: `Faculty Replied to Your Doubt`,
      message: `${actor.fullName} responded to "${doubt.title}"`,
      category: 'Doubt',
      linkPath: '/doubts',
    });
    saveDemoState(state);
    return doubt;
  },

  async routeDoubtToFaculty(_student, doubtId, facultyId) {
    const state = getMutableState();
    const doubt = state.doubts.find((d) => d.id === doubtId);
    const faculty = state.faculty.find((f) => f.id === facultyId);
    if (!doubt || !faculty) throw new Error('Doubt or faculty record not found.');
    doubt.facultyId = faculty.id;
    doubt.facultyName = faculty.name;
    doubt.status = 'Sent to Faculty';
    doubt.updatedAt = new Date().toISOString();
    if (faculty.userId) {
      pushNotification(state, {
        userId: faculty.userId,
        title: `Doubt Routed: ${doubt.subjectName}`,
        message: doubt.title,
        category: 'Doubt',
        linkPath: '/faculty-portal/doubts',
      });
    }
    saveDemoState(state);
    return doubt;
  },

  async saveAnnouncement(actor, input) {
    if (actor.role !== 'admin' && actor.role !== 'faculty') {
      throw new Error('Only administrators or faculty can publish announcements.');
    }
    const state = getMutableState();
    if (input.id) {
      const existing = state.announcements.find((a) => a.id === input.id);
      if (existing) {
        existing.title = input.title.trim();
        existing.category = input.category;
        existing.content = input.content.trim();
        existing.isPinned = input.isPinned;
        saveDemoState(state);
        return existing;
      }
    }
    const created: Announcement = {
      id: makeId('ann'),
      title: input.title.trim(),
      category: input.category,
      content: input.content.trim(),
      isPinned: input.isPinned,
      authorName: actor.fullName,
      createdAt: new Date().toISOString(),
    };
    state.announcements.unshift(created);
    for (const user of state.users.filter((u) => u.role === 'student')) {
      pushNotification(state, {
        userId: user.id,
        title: `Notice: ${created.title}`,
        message: created.content.slice(0, 100),
        category: 'Event',
        linkPath: '/events',
      });
    }
    saveDemoState(state);
    return created;
  },

  async deleteAnnouncement(actor, id) {
    if (actor.role !== 'admin') throw new Error('Only administrators can delete announcements.');
    const state = getMutableState();
    state.announcements = state.announcements.filter((a) => a.id !== id);
    saveDemoState(state);
  },

  async saveEvent(actor, input) {
    if (actor.role !== 'admin') throw new Error('Only administrators can create or edit events.');
    const state = getMutableState();
    if (input.id) {
      const existing = state.events.find((e) => e.id === input.id);
      if (existing) {
        Object.assign(existing, input);
        saveDemoState(state);
        return existing;
      }
    }
    const created: CampusEvent = {
      id: makeId('evt'),
      title: input.title.trim(),
      category: input.category,
      description: input.description.trim(),
      date: input.date,
      venue: input.venue.trim(),
      organizer: input.organizer.trim(),
      registrationOpen: input.registrationOpen,
      registeredUserIds: [],
    };
    state.events.unshift(created);
    saveDemoState(state);
    return created;
  },

  async deleteEvent(actor, id) {
    if (actor.role !== 'admin') throw new Error('Only administrators can delete events.');
    const state = getMutableState();
    state.events = state.events.filter((e) => e.id !== id);
    saveDemoState(state);
  },

  async toggleEventRegistration(user, eventId) {
    const state = getMutableState();
    const evt = state.events.find((e) => e.id === eventId);
    if (!evt) return;
    if (evt.registeredUserIds.includes(user.id)) {
      evt.registeredUserIds = evt.registeredUserIds.filter((id) => id !== user.id);
    } else {
      evt.registeredUserIds.push(user.id);
    }
    saveDemoState(state);
  },

  async createLostFoundItem(user, input) {
    const state = getMutableState();
    const item: LostFoundItem = {
      id: makeId('lf'),
      ...input,
      status: 'Open',
      reportedBy: user.id,
      createdAt: new Date().toISOString(),
    };
    state.lostFound.unshift(item);
    saveDemoState(state);
    return item;
  },

  async markLostFoundClaimed(user, itemId) {
    const state = getMutableState();
    const item = state.lostFound.find((i) => i.id === itemId);
    if (!item) return;
    if (item.reportedBy !== user.id && user.role !== 'admin') {
      throw new Error('Only the reporter or an administrator can mark this item claimed.');
    }
    item.status = 'Claimed';
    saveDemoState(state);
  },

  async togglePlacementAction(user, placementId, action) {
    const state = getMutableState();
    const item = state.placements.find((p) => p.id === placementId);
    if (!item) return;
    const listKey = action === 'bookmark' ? 'bookmarkedUserIds' : 'appliedUserIds';
    if (item[listKey].includes(user.id)) {
      item[listKey] = item[listKey].filter((id) => id !== user.id);
    } else {
      item[listKey].push(user.id);
    }
    saveDemoState(state);
  },

  async submitGrievance(student, input) {
    if (student.role !== 'student') {
      throw new Error('Student Grievance Portal accepts submissions from authenticated students.');
    }
    const state = getMutableState();
    const now = new Date().toISOString();
    const grievance: Grievance = {
      id: makeId('grv'),
      trackingCode: `GRV-2026-${100 + state.grievances.length}`,
      studentId: student.id,
      category: input.category,
      subject: input.subject.trim(),
      details: input.details.trim(),
      status: 'Submitted',
      createdAt: now,
      updatedAt: now,
    };
    state.grievances.unshift(grievance);
    for (const admin of state.users.filter((u) => u.role === 'admin')) {
      pushNotification(state, {
        userId: admin.id,
        title: `Confidential Grievance: ${grievance.trackingCode}`,
        message: `${grievance.category} — requires confidential administrative review.`,
        category: 'System',
        linkPath: '/admin/grievances',
      });
    }
    saveDemoState(state);
    return grievance;
  },

  async updateGrievance(admin, grievanceId, patch) {
    if (admin.role !== 'admin') throw new Error('Only administrators can update grievance status.');
    const state = getMutableState();
    const grievance = state.grievances.find((g) => g.id === grievanceId);
    if (!grievance) throw new Error('Grievance not found.');
    grievance.status = patch.status;
    grievance.adminResolution = patch.adminResolution.trim();
    grievance.updatedAt = new Date().toISOString();
    pushNotification(state, {
      userId: grievance.studentId,
      title: `Grievance Update: ${grievance.trackingCode}`,
      message: `Status changed to ${patch.status}. View confidential response in Grievance Portal.`,
      category: 'System',
      linkPath: '/grievances',
    });
    saveDemoState(state);
    return grievance;
  },

  async saveFacility(actor, input) {
    if (actor.role !== 'admin') throw new Error('Only administrators can manage facilities.');
    const state = getMutableState();
    if (input.id) {
      const existing = state.facilities.find((f) => f.id === input.id);
      if (existing) {
        Object.assign(existing, input);
        saveDemoState(state);
        return existing;
      }
    }
    const created: Facility = { ...input, id: makeId('facil') };
    state.facilities.unshift(created);
    saveDemoState(state);
    return created;
  },

  async deleteFacility(actor, id) {
    if (actor.role !== 'admin') throw new Error('Only administrators can remove facilities.');
    const state = getMutableState();
    state.facilities = state.facilities.filter((f) => f.id !== id);
    saveDemoState(state);
  },

  async saveDepartment(actor, input) {
    if (actor.role !== 'admin') throw new Error('Only administrators can manage departments.');
    const state = getMutableState();
    if (input.id) {
      const existing = state.departments.find((d) => d.id === input.id);
      if (existing) {
        Object.assign(existing, input);
        saveDemoState(state);
        return existing;
      }
    }
    const created: Department = { ...input, id: makeId('dept') };
    state.departments.push(created);
    saveDemoState(state);
    return created;
  },

  async toggleUserActive(admin, userId) {
    if (admin.role !== 'admin') throw new Error('Only administrators can manage user accounts.');
    if (admin.id === userId) throw new Error('Cannot deactivate your own admin account.');
    const state = getMutableState();
    const target = state.users.find((u) => u.id === userId);
    if (target) {
      target.isActive = !target.isActive;
      saveDemoState(state);
    }
  },

  async markNotificationRead(user, notificationId) {
    const state = getMutableState();
    const notif = state.notifications.find((n) => n.id === notificationId && n.userId === user.id);
    if (notif) {
      notif.isRead = true;
      saveDemoState(state);
    }
  },

  async markAllNotificationsRead(user) {
    const state = getMutableState();
    for (const n of state.notifications) {
      if (n.userId === user.id) n.isRead = true;
    }
    saveDemoState(state);
  },

  async resetDemo() {
    resetDemoState();
  },
};
