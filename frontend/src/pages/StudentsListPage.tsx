import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { StudentFormModal } from '../components/StudentFormModal';
import type { StudentPayload, StudentSummary } from '../types';
import { exportStudentsCsv } from '../utils/export';

type StatusFilter = 'all' | 'graded' | 'ungraded' | 'high' | 'mid' | 'low';
type SortOption =
  | 'name-asc'
  | 'name-desc'
  | 'number-asc'
  | 'number-desc'
  | 'average-desc'
  | 'average-asc'
  | 'subjects-desc'
  | 'subjects-asc';

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'All',
  graded: 'Graded',
  ungraded: 'Ungraded',
  high: 'High (85+)',
  mid: 'Mid (75–84)',
  low: 'Needs Attention (<75)',
};

const SORT_LABELS: Record<SortOption, string> = {
  'name-asc': 'Name (A–Z)',
  'name-desc': 'Name (Z–A)',
  'number-asc': 'Student # (Asc)',
  'number-desc': 'Student # (Desc)',
  'average-desc': 'Average (High → Low)',
  'average-asc': 'Average (Low → High)',
  'subjects-desc': 'Subjects (Most → Fewest)',
  'subjects-asc': 'Subjects (Fewest → Most)',
};

function getScoreBadgeClass(score: number | null): string {
  if (score === null) return 'badge badge-neutral';
  if (score >= 85) return 'badge badge-good';
  if (score >= 75) return 'badge badge-mid';
  return 'badge badge-low';
}

function compareNames(a: StudentSummary, b: StudentSummary): number {
  const last = a.lastName.localeCompare(b.lastName, undefined, { sensitivity: 'base' });
  if (last !== 0) return last;
  return a.firstName.localeCompare(b.firstName, undefined, { sensitivity: 'base' });
}

export function StudentsListPage() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [printedAt, setPrintedAt] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentSummary | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const loadStudents = async () => {
    try {
      setError(null);
      const data = await api.getStudents();
      setStudents(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load students. Make sure the backend server is running on port 3000.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const courseOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const s of students) {
      if (s.course && s.course.trim()) {
        unique.add(s.course.trim());
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const hasUncoursedStudent = useMemo(
    () => students.some((s) => !s.course || !s.course.trim()),
    [students],
  );

  const filterCounts = useMemo<Record<StatusFilter, number>>(
    () => ({
      all: students.length,
      graded: students.filter((s) => s.gradeCount > 0).length,
      ungraded: students.filter((s) => s.gradeCount === 0).length,
      high: students.filter((s) => s.averageScore !== null && s.averageScore >= 85).length,
      mid: students.filter(
        (s) => s.averageScore !== null && s.averageScore >= 75 && s.averageScore < 85,
      ).length,
      low: students.filter((s) => s.averageScore !== null && s.averageScore < 75).length,
    }),
    [students],
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = students.filter((s) => {
      if (q) {
        const matchesSearch =
          s.studentNumber.toLowerCase().includes(q) ||
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
          `${s.lastName}, ${s.firstName}`.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.course ?? '').toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }

      if (courseFilter === '__none__') {
        if (s.course && s.course.trim()) return false;
      } else if (courseFilter !== 'all') {
        if ((s.course ?? '').trim() !== courseFilter) return false;
      }

      switch (statusFilter) {
        case 'graded':
          return s.gradeCount > 0;
        case 'ungraded':
          return s.gradeCount === 0;
        case 'high':
          return s.averageScore !== null && s.averageScore >= 85;
        case 'mid':
          return s.averageScore !== null && s.averageScore >= 75 && s.averageScore < 85;
        case 'low':
          return s.averageScore !== null && s.averageScore < 75;
        default:
          return true;
      }
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'name-asc':
          return compareNames(a, b);
        case 'name-desc':
          return compareNames(b, a);
        case 'number-asc':
          return a.studentNumber.localeCompare(b.studentNumber, undefined, { numeric: true });
        case 'number-desc':
          return b.studentNumber.localeCompare(a.studentNumber, undefined, { numeric: true });
        case 'subjects-desc':
          return b.gradeCount - a.gradeCount || compareNames(a, b);
        case 'subjects-asc':
          return a.gradeCount - b.gradeCount || compareNames(a, b);
        case 'average-desc':
        case 'average-asc': {
          if (a.averageScore === null && b.averageScore === null) return compareNames(a, b);
          if (a.averageScore === null) return 1;
          if (b.averageScore === null) return -1;
          const diff =
            sortBy === 'average-desc'
              ? b.averageScore - a.averageScore
              : a.averageScore - b.averageScore;
          return diff !== 0 ? diff : compareNames(a, b);
        }
      }
    });
  }, [students, search, courseFilter, statusFilter, sortBy]);

  const classAverage = useMemo(() => {
    const graded = students.filter((s) => s.averageScore !== null);
    if (graded.length === 0) return null;
    const total = graded.reduce((sum, s) => sum + (s.averageScore ?? 0), 0);
    return (total / graded.length).toFixed(2);
  }, [students]);

  const hasActiveFilters =
    search.trim() !== '' || courseFilter !== 'all' || statusFilter !== 'all';

  const handleClearFilters = () => {
    setSearch('');
    setCourseFilter('all');
    setStatusFilter('all');
    setSortBy('name-asc');
  };

  const handleHeaderSort = (field: 'number' | 'name' | 'subjects' | 'average') => {
    if (field === 'number') {
      setSortBy((prev) => (prev === 'number-asc' ? 'number-desc' : 'number-asc'));
    } else if (field === 'name') {
      setSortBy((prev) => (prev === 'name-asc' ? 'name-desc' : 'name-asc'));
    } else if (field === 'subjects') {
      setSortBy((prev) => (prev === 'subjects-desc' ? 'subjects-asc' : 'subjects-desc'));
    } else {
      setSortBy((prev) => (prev === 'average-desc' ? 'average-asc' : 'average-desc'));
    }
  };

  const getSortArrow = (field: 'number' | 'name' | 'subjects' | 'average'): string => {
    if (sortBy === `${field}-asc`) return '▲';
    if (sortBy === `${field}-desc`) return '▼';
    return '↕';
  };

  const handleExportCsv = () => {
    if (filteredStudents.length === 0) return;
    exportStudentsCsv(filteredStudents);
  };

  const handlePrint = () => {
    setPrintedAt(new Date().toLocaleString());
    setTimeout(() => window.print(), 50);
  };

  const handleOpenCreate = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (student: StudentSummary) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleSaveStudent = async (payload: StudentPayload) => {
    if (editingStudent) {
      await api.updateStudent(editingStudent.id, payload);
      setSuccessMsg(`Updated ${payload.firstName} ${payload.lastName}.`);
    } else {
      await api.createStudent(payload);
      setSuccessMsg(`Added student ${payload.firstName} ${payload.lastName}.`);
    }
    await loadStudents();
  };

  const handleDeleteStudent = async (student: StudentSummary) => {
    const confirmed = window.confirm(
      `Delete ${student.firstName} ${student.lastName} (${student.studentNumber})?\n\nThis will also permanently delete all ${student.gradeCount} grade record(s) belonging to this student.`,
    );
    if (!confirmed) return;

    setDeletingId(student.id);
    setError(null);
    setSuccessMsg(null);

    try {
      await api.deleteStudent(student.id);
      setSuccessMsg(`Deleted ${student.firstName} ${student.lastName} and their grades.`);
      await loadStudents();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete student.');
    } finally {
      setDeletingId(null);
    }
  };

  const activeFilterSummary = [
    `Status: ${STATUS_LABELS[statusFilter]}`,
    `Course: ${
      courseFilter === 'all'
        ? 'All'
        : courseFilter === '__none__'
          ? 'No Course Listed'
          : courseFilter
    }`,
    search.trim() ? `Search: "${search.trim()}"` : null,
    `Sort: ${SORT_LABELS[sortBy]}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div>
      <div className="print-only print-header">
        <h1>Student Grades Manager — Student Roster Report</h1>
        <p className="print-meta">
          Generated: {printedAt || new Date().toLocaleString()} · Showing {filteredStudents.length} of{' '}
          {students.length} student(s)
        </p>
        <p className="print-meta">{activeFilterSummary}</p>
      </div>

      <div className="page-header no-print">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">
            Manage student profiles, inspect subject grades, and track overall averages.
          </p>
        </div>
        <div className="actions-row">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={filteredStudents.length === 0}
            onClick={handleExportCsv}
          >
            Export CSV
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={loading || filteredStudents.length === 0}
            onClick={handlePrint}
          >
            Print Report
          </button>
          <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
            + Add Student
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">{students.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Students With Grades</div>
          <div className="stat-value">{filterCounts.graded}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Overall Average</div>
          <div className="stat-value">{classAverage !== null ? `${classAverage}%` : '—'}</div>
        </div>
      </div>

      {error && <div className="alert alert-error no-print">{error}</div>}
      {successMsg && <div className="alert alert-success no-print">{successMsg}</div>}

      <div className="card">
        <div className="filter-bar no-print">
          <div className="filter-controls">
            <input
              type="search"
              className="input filter-search"
              placeholder="Search by ID, name, email, or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="select filter-select"
              aria-label="Filter by course"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="all">All Courses</option>
              {courseOptions.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
              {hasUncoursedStudent && <option value="__none__">No Course Listed</option>}
            </select>

            <select
              className="select filter-select"
              aria-label="Sort students"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                <option key={option} value={option}>
                  Sort: {SORT_LABELS[option]}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearFilters}>
                Clear Filters
              </button>
            )}
          </div>

          <div className="filter-chips-row">
            <div className="filter-chips" role="group" aria-label="Filter students by grade status">
              {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-chip ${statusFilter === key ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter(key)}
                >
                  {STATUS_LABELS[key]} <span className="chip-count">{filterCounts[key]}</span>
                </button>
              ))}
            </div>

            <span className="hint">
              Showing {filteredStudents.length} of {students.length} student(s)
            </span>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="empty-state">
            {students.length === 0
              ? 'No students found yet. Click "+ Add Student" to create one.'
              : 'No students match your current search or filters.'}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>
                    <button
                      type="button"
                      className="sort-header-btn"
                      onClick={() => handleHeaderSort('number')}
                    >
                      Student # <span className="sort-arrow">{getSortArrow('number')}</span>
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className="sort-header-btn"
                      onClick={() => handleHeaderSort('name')}
                    >
                      Name <span className="sort-arrow">{getSortArrow('name')}</span>
                    </button>
                  </th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>
                    <button
                      type="button"
                      className="sort-header-btn"
                      onClick={() => handleHeaderSort('subjects')}
                    >
                      Subjects <span className="sort-arrow">{getSortArrow('subjects')}</span>
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className="sort-header-btn"
                      onClick={() => handleHeaderSort('average')}
                    >
                      Average <span className="sort-arrow">{getSortArrow('average')}</span>
                    </button>
                  </th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <strong>{student.studentNumber}</strong>
                    </td>
                    <td>
                      <Link to={`/students/${student.id}`}>
                        <strong>
                          {student.lastName}, {student.firstName}
                        </strong>
                      </Link>
                    </td>
                    <td>{student.email}</td>
                    <td>{student.course || <span className="hint">—</span>}</td>
                    <td>{student.gradeCount}</td>
                    <td>
                      <span className={getScoreBadgeClass(student.averageScore)}>
                        {student.averageScore !== null ? `${student.averageScore}%` : 'No grades'}
                      </span>
                    </td>
                    <td className="no-print">
                      <div className="actions-row">
                        <Link to={`/students/${student.id}`} className="btn btn-primary btn-sm">
                          Grades
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleOpenEdit(student)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={deletingId === student.id}
                          onClick={() => handleDeleteStudent(student)}
                        >
                          {deletingId === student.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StudentFormModal
        isOpen={isModalOpen}
        initialData={editingStudent}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveStudent}
      />
    </div>
  );
}