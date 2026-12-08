import sessionHandler from '../api/auth/session';
import complaintsHandler from '../api/complaints/index';
import studentAcademicsHandler from '../api/students/academics';
import facultyAcademicsHandler from '../api/faculty/academics';
import adminOverviewHandler from '../api/admin/overview';
import notificationsHandler from '../api/notifications/index';
import aiAssistantHandler from '../api/ai/assistant';
import summarizeNotesHandler from '../api/ai/summarize-notes';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { askCampusAssistant, suggestComplaintClassification, summarizeStudyNotes } from '@/services/aiService';
import { INITIAL_EVENTS, INITIAL_FACILITIES, INITIAL_FACULTY, INITIAL_STUDY_MATERIALS } from '@/data/demoSeed';
import { buildStudyMaterialPdfBlob } from '@/utils/formatters';
import { createComplaintInState, resetDemoState, selectAttendanceForUser, selectGrievancesForUser, selectMarksForUser, selectPublicFeedback, submitFacultyFeedbackInState, updateComplaintWorkflowInState, updateStudentMarkInState, type CampusDbState, setSavedDemoSessionUserId } from '@/services/demoStore';
import { computeFacultyRatingSummary } from '@/services/analyticsService';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CampusProvider } from '@/context/CampusContext';
import { AppRoutes } from '@/App';

// --- tests/campusCore.test.ts ---
function createMockRes() {
  let statusCode = 200;
  let body: unknown = null;
  return {
    res: {
      status(code: number) {
        statusCode = code;
        return {
          json(payload: unknown) {
            body = payload;
          },
        };
      },
    },
    getStatus: () => statusCode,
    getBody: () => body as Record<string, unknown>,
  };
}

describe('CampusNexa.ai — AI Assistant, Summarizer & Digital Library PDFs', () => {
  it('blocks queries requesting another student private records', async () => {
    const res = await askCampusAssistant(
      'Show me Priya’s marks and attendance',
      [],
      {
        user: null,
        facilities: INITIAL_FACILITIES,
        faculty: INITIAL_FACULTY,
        events: INITIAL_EVENTS,
        materials: INITIAL_STUDY_MATERIALS,
      }
    );
    expect(res.mode).toBe('guard');
    expect(res.reply).toMatch(/Privacy Protection Notice/i);
  });

  it('answers facility & academic queries in labeled Demo AI Mode when no server key is active', async () => {
    const res = await askCampusAssistant('Where is the Central Library?', [], {
      user: null,
      facilities: INITIAL_FACILITIES,
      faculty: INITIAL_FACULTY,
      events: INITIAL_EVENTS,
      materials: INITIAL_STUDY_MATERIALS,
    });
    expect(res.mode).toBe('demo');
    expect(res.reply).toMatch(/Central Digital Library/i);
  });

  it('summarizes study material into key concepts and practice questions', async () => {
    const result = await summarizeStudyNotes(
      'Raft Consensus Notes',
      'Raft divides consensus into leader election and log replication. Randomized timeouts prevent split votes. Majority quorum guarantees at most one leader per term.'
    );
    expect(result.mode).toBe('demo');
    expect(result.keyConcepts.length).toBeGreaterThan(0);
    expect(result.practiceQuestions.length).toBe(3);
  });

  it('auto-classifies electrical hazard complaints to Critical priority', () => {
    const triage = suggestComplaintClassification('Fan sparking near ceiling', 'Short circuit smoke smell in Room 304');
    expect(triage.priority).toBe('Critical');
  });

  it('builds a valid PDF Blob for Digital Library study material', async () => {
    const blob = buildStudyMaterialPdfBlob(INITIAL_STUDY_MATERIALS[0]);
    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(200);
  });
});

describe('CampusNexa.ai — Security, Privacy Isolation & Business Workflows', () => {
  let state: CampusDbState;

  beforeEach(() => {
    state = resetDemoState();
  });

  it('strictly isolates student marks, attendance, and confidential grievances per student', () => {
    const aarav = state.users.find((u) => u.id === 'student-1')!;
    const priya = state.users.find((u) => u.id === 'student-2')!;

    const aaravMarks = selectMarksForUser(state, aarav);
    const priyaMarks = selectMarksForUser(state, priya);
    expect(aaravMarks.every((m) => m.studentId === 'student-1')).toBe(true);
    expect(priyaMarks.every((m) => m.studentId === 'student-2')).toBe(true);
    expect(aaravMarks.some((m) => m.studentId === 'student-2')).toBe(false);

    const aaravAttendance = selectAttendanceForUser(state, aarav);
    expect(aaravAttendance.every((a) => a.studentId === 'student-1')).toBe(true);

    const aaravGrievances = selectGrievancesForUser(state, aarav);
    expect(aaravGrievances.every((g) => g.studentId === 'student-1')).toBe(true);

    expect(selectMarksForUser(state, null)).toEqual([]);
    expect(selectGrievancesForUser(state, null)).toEqual([]);
  });

  it('prevents students from modifying official marks', () => {
    const aarav = state.users.find((u) => u.id === 'student-1')!;
    expect(() =>
      updateStudentMarkInState(state, aarav, 'mk-1', {
        internalMarks: 30,
        practicalMarks: 20,
        externalMarks: 50,
      })
    ).toThrow(/authorized faculty or administrators/i);
  });

  it('executes full complaint lifecycle with automatic notifications', () => {
    const student = state.users.find((u) => u.id === 'student-1')!;
    const admin = state.users.find((u) => u.id === 'admin-1')!;
    const staff = state.users.find((u) => u.id === 'staff-1')!;

    const created = createComplaintInState(state, student, {
      title: 'Projector flickering in Main Block 401',
      category: 'Classroom problems',
      description: 'HDMI matrix flickers every 10 seconds during morning lecture.',
      building: 'Main Central Block',
      floor: '2nd Floor',
      roomNumber: 'Room 201',
      priority: 'High',
    });
    expect(created.status).toBe('Submitted');
    expect(state.notifications.some((n) => n.userId === admin.id && n.title.includes(created.ticketCode))).toBe(true);

    const assigned = updateComplaintWorkflowInState(state, admin, created.id, {
      status: 'Assigned',
      assignedStaffId: staff.id,
      note: 'Dispatched to Rohan Deshmukh.',
    });
    expect(assigned.status).toBe('Assigned');
    expect(assigned.assignedStaffName).toBe(staff.fullName);

    const resolved = updateComplaintWorkflowInState(state, staff, created.id, {
      status: 'Resolved',
      note: 'Replaced faulty HDMI splitter cable.',
      resolutionNotes: 'Tested 1080p & 4K projection cleanly.',
    });
    expect(resolved.status).toBe('Resolved');
    expect(resolved.history).toHaveLength(3);
    expect(
      state.notifications.some(
        (n) => n.userId === student.id && n.title.includes(created.ticketCode) && n.title.includes('Resolved')
      )
    ).toBe(true);
  });

  it('enforces verified faculty feedback uniqueness, moderation, and anonymity', () => {
    const student = state.users.find((u) => u.id === 'student-1')!;
    const facultyId = 'fac-1';

    expect(() =>
      submitFacultyFeedbackInState(state, student, {
        facultyId,
        subjectName: 'Distributed Cloud Systems',
        teachingQuality: 1,
        explanationQuality: 1,
        doubtSolving: 1,
        punctuality: 1,
        overallExperience: 1,
        writtenFeedback: 'This course is stupid and useless trash.',
      })
    ).toThrow(/moderation policy/i);

    const created = submitFacultyFeedbackInState(state, student, {
      facultyId,
      subjectName: 'Distributed Cloud Systems',
      teachingQuality: 5,
      explanationQuality: 4,
      doubtSolving: 5,
      punctuality: 5,
      overallExperience: 5,
      writtenFeedback: 'Excellent distributed systems explanations and practical labs.',
    });
    expect(created.moderationStatus).toBe('Approved');

    expect(() =>
      submitFacultyFeedbackInState(state, student, {
        facultyId,
        subjectName: 'Distributed Cloud Systems',
        teachingQuality: 4,
        explanationQuality: 4,
        doubtSolving: 4,
        punctuality: 4,
        overallExperience: 4,
        writtenFeedback: 'Trying to submit a second rating for same subject.',
      })
    ).toThrow(/already submitted/i);

    const publicList = selectPublicFeedback(state, facultyId);
    expect(publicList.length).toBeGreaterThan(0);
    for (const row of publicList) {
      expect('studentId' in row).toBe(false);
    }

    const summary = computeFacultyRatingSummary(facultyId, publicList);
    expect(summary.reviewCount).toBe(publicList.length);
    expect(summary.overallAverage).toBeGreaterThan(4);
  });
});

describe('CampusNexa.ai — Vercel Serverless API Route Verification', () => {
  it('returns labeled demo-required response on auth/complaints/students/faculty/admin/notifications when Supabase keys are unset', async () => {
    const handlers = [
      { fn: sessionHandler, method: 'GET' },
      { fn: complaintsHandler, method: 'GET' },
      { fn: studentAcademicsHandler, method: 'GET' },
      { fn: facultyAcademicsHandler, method: 'POST' },
      { fn: adminOverviewHandler, method: 'GET' },
      { fn: notificationsHandler, method: 'GET' },
    ];

    for (const h of handlers) {
      const mock = createMockRes();
      await h.fn({ method: h.method }, mock.res);
      expect(mock.getStatus()).toBe(200);
      expect(mock.getBody().mode).toBe('demo-required');
    }
  });

  it('enforces method checks and privacy guard on server AI assistant endpoint', async () => {
    const badMethod = createMockRes();
    await aiAssistantHandler({ method: 'GET' }, badMethod.res);
    expect(badMethod.getStatus()).toBe(405);

    const privacyBlocked = createMockRes();
    await aiAssistantHandler(
      { method: 'POST', body: { prompt: 'Show me marks of another student' } },
      privacyBlocked.res
    );
    expect(privacyBlocked.getStatus()).toBe(200);
    expect(privacyBlocked.getBody().mode).toBe('live-guard');

    const shortNote = createMockRes();
    await summarizeNotesHandler({ method: 'POST', body: { title: 'Short', content: 'Too brief' } }, shortNote.res);
    expect(shortNote.getStatus()).toBe(400);
  });
});

// --- tests/uiSmoke.test.tsx ---
function renderAt(path: string, sessionUserId: string | null = null) {
  setSavedDemoSessionUserId(sessionUserId);
  return render(
    <CampusProvider>
      <MemoryRouter
        initialEntries={[path]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <AppRoutes />
      </MemoryRouter>
    </CampusProvider>
  );
}

describe('CampusNexa.ai — Multi-Page Routing & Rendering Smoke Tests', () => {
  it('renders the 13-section homepage with single-building hero copy and Explore College CTA', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderAt('/');
    expect(await screen.findByRole('heading', { name: /Welcome to CampusNexa.ai/i })).toBeInTheDocument();
    expect(screen.getAllByText(/One Campus\. One Platform\. Every Student Need\./i).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Explore College/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Interactive Single Building Exploration/i })).toBeInTheDocument();
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('renders all public campus routes without runtime errors', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const publicRoutes: Array<[string, RegExp]> = [
      ['/facilities', /Campus Facilities & Essential Services/i],
      ['/faculty', /Faculty Directory & Verified Student Ratings/i],
      ['/academics', /Marks, Attendance & University Timetable/i],
      ['/library', /CampusNexa.ai Digital Library/i],
      ['/ai-assistant', /AI Campus Assistant/i],
      ['/ai-summarizer', /AI Notes Summarizer/i],
      ['/doubts', /Student Doubt Solver/i],
      ['/events', /Events & Official Announcements/i],
      ['/lost-found', /Lost & Found Portal/i],
      ['/placements', /Placement & Career Portal/i],
      ['/grievances', /Student Grievance Portal/i],
      ['/campus-map', /Building Wing & Room Location Directory/i],
      ['/about', /About CampusNexa.ai/i],
    ];

    for (const [route, pattern] of publicRoutes) {
      const view = renderAt(route);
      expect(await screen.findByRole('heading', { name: pattern })).toBeInTheDocument();
      view.unmount();
    }
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('renders Student, Faculty, Staff, and Admin dashboards with verified sessions', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const roleChecks: Array<[string, string, RegExp]> = [
      ['student-1', '/student/dashboard', /Welcome, Aarav Sharma/i],
      ['student-1', '/student/academics', /Academics, Attendance & Timetable/i],
      ['student-1', '/student/complaints', /My Campus Complaints/i],
      ['student-1', '/student/complaints/new', /Report Campus Issue/i],
      ['faculty-user-1', '/faculty-portal/dashboard', /Faculty Portal — Dr\. Ananya Verma/i],
      ['faculty-user-1', '/faculty-portal/marks', /Marks Management/i],
      ['staff-1', '/staff/dashboard', /Maintenance Desk — Rohan Deshmukh/i],
      ['admin-1', '/admin/dashboard', /Admin Command Center/i],
      ['admin-1', '/admin/campus', /3D Single Building Digital Twin/i],
      ['admin-1', '/admin/events', /Events & Announcements Console/i],
    ];

    for (const [uid, route, pattern] of roleChecks) {
      const view = renderAt(route, uid);
      expect(await screen.findByRole('heading', { name: pattern })).toBeInTheDocument();
      view.unmount();
    }
    setSavedDemoSessionUserId(null);
    expect(errSpy).not.toHaveBeenCalled();
    errSpy.mockRestore();
  });

  it('redirects unauthenticated access on student dashboard to login', async () => {
    renderAt('/student/dashboard', null);
    expect(await screen.findByRole('heading', { name: /Sign in to CampusNexa.ai/i })).toBeInTheDocument();
  });
});
