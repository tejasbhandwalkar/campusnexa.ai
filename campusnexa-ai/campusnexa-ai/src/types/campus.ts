export type UserRole = 'student' | 'faculty' | 'staff' | 'admin';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  avatarInitials: string;
  phone: string;
  isActive: boolean;
  // Student fields
  studentRollNo?: string;
  semester?: number;
  section?: string;
  cgpa?: number;
  hostelBlock?: string;
  // Faculty fields
  designation?: string;
  facultyProfileId?: string;
  // Staff fields
  staffSpecialty?: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  building: string;
  headName: string;
  contactEmail: string;
  description: string;
  studentCount: number;
  facultyCount: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  department: string;
  semester: number;
  credits: number;
  facultyId: string;
  facultyName: string;
}

export interface MarkRecord {
  id: string;
  studentId: string;
  studentName?: string;
  studentRollNo?: string;
  subjectCode: string;
  subjectName: string;
  semester: number;
  internalMarks: number; // max 30
  practicalMarks: number; // max 20
  externalMarks: number; // max 50
  maxMarks: number; // 100
  grade: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  subjectCode: string;
  subjectName: string;
  month: string;
  attendedClasses: number;
  totalClasses: number;
  updatedAt: string;
}

export interface TimetableEntry {
  id: string;
  department: string;
  semester: number;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  startTime: string;
  endTime: string;
  subjectCode: string;
  subjectName: string;
  facultyName: string;
  room: string;
  sessionType: 'Lecture' | 'Lab' | 'Tutorial';
}

export interface AssignmentItem {
  id: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  semester: number;
  title: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  submittedByStudentIds: string[];
}

export interface ExamScheduleItem {
  id: string;
  subjectCode: string;
  subjectName: string;
  department: string;
  semester: number;
  examType: 'Internal Assessment' | 'End-Semester' | 'Practical Viva';
  date: string;
  timeSlot: string;
  hall: string;
}

export type FacilityCategory =
  | 'Library'
  | 'Canteen'
  | 'Hostel'
  | 'Sports facilities'
  | 'Transportation'
  | 'Laboratories'
  | 'Computer rooms'
  | 'Seminar halls'
  | 'Student helpdesk'
  | 'Administrative office'
  | 'Medical assistance'
  | 'Emergency contacts';

export interface Facility {
  id: string;
  name: string;
  category: FacilityCategory;
  description: string;
  location: string;
  building: string;
  operatingHours: string;
  contactPhone: string;
  contactEmail: string;
  status: 'Open' | '24/7' | 'Maintenance' | 'Restricted';
  highlights: string[];
}

export interface FacultyProfile {
  id: string;
  userId?: string;
  name: string;
  department: string;
  designation: string;
  qualifications: string;
  subjectsTaught: string[];
  experienceYears: number;
  officeHours: string;
  consultationAvailable: boolean;
  cabinLocation: string;
  officialEmail: string;
  bio: string;
  avatarGradient: string;
}

export interface FacultyFeedback {
  id: string;
  facultyId: string;
  studentId: string; // Strictly masked in public responses
  subjectName: string;
  teachingQuality: number;
  explanationQuality: number;
  doubtSolving: number;
  punctuality: number;
  overallExperience: number;
  writtenFeedback: string;
  moderationStatus: 'Approved' | 'Flagged' | 'Hidden';
  flaggedReason?: string;
  createdAt: string;
}

export interface PublicFacultyFeedback {
  id: string;
  facultyId: string;
  subjectName: string;
  teachingQuality: number;
  explanationQuality: number;
  doubtSolving: number;
  punctuality: number;
  overallExperience: number;
  writtenFeedback: string;
  createdAt: string;
  verifiedLabel: string;
}

export type ComplaintCategory =
  | 'Broken fans'
  | 'Electricity problems'
  | 'Water leakage'
  | 'Washroom maintenance'
  | 'Classroom problems'
  | 'Laboratory equipment issues'
  | 'Wi-Fi problems'
  | 'Library issues'
  | 'Cleanliness problems'
  | 'Other campus-related issues';

export type ComplaintStatus = 'Submitted' | 'Under Review' | 'Assigned' | 'In Progress' | 'Resolved';
export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface ComplaintUpdate {
  id: string;
  status: ComplaintStatus;
  note: string;
  actorName: string;
  timestamp: string;
}

export interface Complaint {
  id: string;
  ticketCode: string;
  title: string;
  category: ComplaintCategory;
  description: string;
  building: string;
  floor: string;
  roomNumber: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  photoUrl?: string;
  reporterId: string;
  reporterName: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  assignedDepartment?: string;
  resolutionNotes?: string;
  history: ComplaintUpdate[];
  createdAt: string;
  updatedAt: string;
}

export type LibraryCategory =
  | 'First Year Engineering'
  | 'Computer Science'
  | 'Artificial Intelligence and Machine Learning'
  | 'Electronics'
  | 'Mathematics'
  | 'Physics'
  | 'Programming'
  | 'Other departments';

export type MaterialType =
  | 'Subject-wise notes'
  | 'Unit-wise notes'
  | 'PDF documents'
  | 'Previous year question papers'
  | 'Practical manuals'
  | 'Assignments'
  | 'Reference materials';

export interface StudyMaterial {
  id: string;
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
  uploadedBy: string;
  uploaderName: string;
  downloads: number;
  createdAt: string;
}

export interface CampusEvent {
  id: string;
  title: string;
  category: 'Hackathon' | 'Workshop' | 'Seminar' | 'Competition' | 'Cultural' | 'Tech Fest';
  description: string;
  date: string;
  venue: string;
  organizer: string;
  registrationOpen: boolean;
  registeredUserIds: string[];
}

export interface Announcement {
  id: string;
  title: string;
  category: 'Examination' | 'Holiday' | 'Academic' | 'General' | 'Placement';
  content: string;
  isPinned: boolean;
  authorName: string;
  createdAt: string;
}

export interface StudentDoubt {
  id: string;
  studentId: string;
  studentName: string;
  facultyId?: string;
  facultyName?: string;
  subjectName: string;
  title: string;
  question: string;
  attachmentName?: string;
  attachmentDataUrl?: string;
  aiExplanation?: string;
  facultyResponse?: string;
  status: 'Open' | 'AI Answered' | 'Sent to Faculty' | 'Resolved';
  createdAt: string;
  updatedAt: string;
}

export interface LostFoundItem {
  id: string;
  itemType: 'Lost' | 'Found';
  title: string;
  category: 'Electronics' | 'ID Card / Keys' | 'Books & Notes' | 'Bag / Apparel' | 'Other';
  location: string;
  dateLabel: string;
  description: string;
  contactHint: string;
  status: 'Open' | 'Claimed';
  reportedBy: string;
  createdAt: string;
}

export interface PlacementOpportunity {
  id: string;
  companyName: string;
  roleTitle: string;
  opportunityType: 'Full-Time' | 'Internship' | 'Drive';
  packageLabel: string;
  minCgpa: number;
  eligibleDepartments: string[];
  driveDate: string;
  deadline: string;
  prepNotes: string;
  bookmarkedUserIds: string[];
  appliedUserIds: string[];
}

export interface Grievance {
  id: string;
  trackingCode: string;
  studentId: string;
  category: 'Academic Evaluation' | 'Examination' | 'Administrative' | 'Hostel & Dining' | 'Scholarship & Finance' | 'Safety & Conduct';
  subject: string;
  details: string;
  status: 'Submitted' | 'In Review' | 'Resolved';
  adminResolution?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: 'Academic' | 'Attendance' | 'Complaint' | 'Event' | 'Doubt' | 'System';
  isRead: boolean;
  linkPath: string;
  createdAt: string;
}

export interface CampusStructure {
  id: string;
  code: string;
  name: string;
  zone: string;
  floors: number;
  description: string;
  position: [number, number, number];
  size: [number, number, number];
  accentColor: string;
  mapX: number; // percentage 0..100 for 2D navigation map
  mapY: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'live' | 'demo' | 'guard';
}

export interface NotesSummaryResult {
  title: string;
  mode: 'live' | 'demo';
  providerLabel: string;
  executiveSummary: string;
  keyConcepts: string[];
  bulletPoints: string[];
  practiceQuestions: string[];
  examTip: string;
}
