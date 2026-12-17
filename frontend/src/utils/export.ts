import type { StudentDetail, StudentSummary } from '../types';

function getDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function sanitizeFilenamePart(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]+/g, '-');
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return String(value);

  const str = String(value);
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(str);
  const safe = needsFormulaGuard ? `'${str}` : str;

  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function downloadCsv(filename: string, rows: Array<Array<string | number | null | undefined>>) {
  const csvBody = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportStudentsCsv(students: StudentSummary[]) {
  const header = [
    'Student Number',
    'Last Name',
    'First Name',
    'Email',
    'Course',
    'Subjects Graded',
    'Average Score (%)',
  ];

  const dataRows = students.map((s) => [
    s.studentNumber,
    s.lastName,
    s.firstName,
    s.email,
    s.course ?? '',
    s.gradeCount,
    s.averageScore !== null ? s.averageScore : '',
  ]);

  downloadCsv(`students-report-${getDateStamp()}.csv`, [header, ...dataRows]);
}

export function exportStudentGradesCsv(student: StudentDetail) {
  const header = [
    'Student Number',
    'Student Name',
    'Email',
    'Course',
    'Subject',
    'Score (%)',
    'Remarks',
    'Updated At',
  ];

  const fullName = `${student.firstName} ${student.lastName}`;
  const dataRows = student.grades.map((g) => [
    student.studentNumber,
    fullName,
    student.email,
    student.course ?? '',
    g.subject.name,
    g.score,
    g.remarks ?? '',
    new Date(g.updatedAt).toISOString().slice(0, 10),
  ]);

  const summaryRow = [
    'SUMMARY',
    fullName,
    '',
    '',
    `Total Subjects: ${student.gradeCount}`,
    student.averageScore !== null ? student.averageScore : '',
    'General Average',
    '',
  ];

  const safeId = sanitizeFilenamePart(student.studentNumber);
  downloadCsv(`grade-sheet-${safeId}-${getDateStamp()}.csv`, [
    header,
    ...dataRows,
    [],
    summaryRow,
  ]);
}