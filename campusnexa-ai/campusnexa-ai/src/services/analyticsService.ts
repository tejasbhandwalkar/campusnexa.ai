import type {
  AttendanceRecord,
  Complaint,
  FacultyProfile,
  MarkRecord,
  PublicFacultyFeedback,
} from '@/types/campus';

export interface FacultyRatingSummary {
  facultyId: string;
  reviewCount: number;
  teachingQuality: number;
  explanationQuality: number;
  doubtSolving: number;
  punctuality: number;
  overallAverage: number;
}

export function computeFacultyRatingSummary(
  facultyId: string,
  approvedFeedback: PublicFacultyFeedback[]
): FacultyRatingSummary {
  const rows = approvedFeedback.filter((f) => f.facultyId === facultyId);
  if (rows.length === 0) {
    return {
      facultyId,
      reviewCount: 0,
      teachingQuality: 0,
      explanationQuality: 0,
      doubtSolving: 0,
      punctuality: 0,
      overallAverage: 0,
    };
  }

  const avg = (picker: (r: PublicFacultyFeedback) => number) =>
    Number((rows.reduce((sum, r) => sum + picker(r), 0) / rows.length).toFixed(2));

  return {
    facultyId,
    reviewCount: rows.length,
    teachingQuality: avg((r) => r.teachingQuality),
    explanationQuality: avg((r) => r.explanationQuality),
    doubtSolving: avg((r) => r.doubtSolving),
    punctuality: avg((r) => r.punctuality),
    overallAverage: avg((r) => r.overallExperience),
  };
}

export function computeCampusHealthScore(complaints: Complaint[]): number {
  if (complaints.length === 0) return 98;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;
  const criticalOpen = complaints.filter((c) => c.status !== 'Resolved' && c.priority === 'Critical').length;
  const highOpen = complaints.filter((c) => c.status !== 'Resolved' && c.priority === 'High').length;
  const resolutionRatio = resolved / complaints.length;
  const raw = Math.round(74 + resolutionRatio * 24 - criticalOpen * 6 - highOpen * 2.5);
  return Math.max(40, Math.min(99, raw));
}

export function computeStudentAcademicsSummary(
  marks: MarkRecord[],
  attendance: AttendanceRecord[]
): {
  averagePercentage: number;
  overallAttendancePct: number;
  lowAttendanceSubjects: Array<{ subjectCode: string; subjectName: string; percentage: number }>;
  chartData: Array<{ subject: string; total: number; internal: number; external: number; attendance: number }>;
} {
  const avgPercentage =
    marks.length > 0
      ? Number(
          (
            marks.reduce((acc, m) => acc + m.internalMarks + m.practicalMarks + m.externalMarks, 0) /
            marks.length
          ).toFixed(1)
        )
      : 0;

  const totalAttended = attendance.reduce((s, a) => s + a.attendedClasses, 0);
  const totalClasses = attendance.reduce((s, a) => s + a.totalClasses, 0);
  const overallAttendancePct = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 100;

  const lowAttendanceSubjects = attendance
    .map((a) => ({
      subjectCode: a.subjectCode,
      subjectName: a.subjectName,
      percentage: a.totalClasses > 0 ? Math.round((a.attendedClasses / a.totalClasses) * 100) : 100,
    }))
    .filter((item) => item.percentage < 75);

  const chartData = marks.map((m) => {
    const att = attendance.find((a) => a.subjectCode === m.subjectCode);
    const attPct = att && att.totalClasses > 0 ? Math.round((att.attendedClasses / att.totalClasses) * 100) : 85;
    return {
      subject: m.subjectCode,
      total: m.internalMarks + m.practicalMarks + m.externalMarks,
      internal: m.internalMarks + m.practicalMarks,
      external: m.externalMarks,
      attendance: attPct,
    };
  });

  return {
    averagePercentage: avgPercentage,
    overallAttendancePct,
    lowAttendanceSubjects,
    chartData,
  };
}

export function buildComplaintCategoryMetrics(complaints: Complaint[]) {
  const counts = new Map<string, number>();
  for (const c of complaints) {
    counts.set(c.category, (counts.get(c.category) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([category, count]) => ({
    category: category.replace(' problems', '').replace(' issues', '').replace(' maintenance', ''),
    count,
  }));
}

export function buildFacultyTopHighlights(
  faculty: FacultyProfile[],
  approvedFeedback: PublicFacultyFeedback[]
) {
  return faculty.map((member) => ({
    faculty: member,
    rating: computeFacultyRatingSummary(member.id, approvedFeedback),
  }));
}
