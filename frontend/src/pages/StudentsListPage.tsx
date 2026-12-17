import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { StudentFormModal } from '../components/StudentFormModal';
import type { StudentPayload, StudentSummary } from '../types';

function getScoreBadgeClass(score: number | null): string {
  if (score === null) return 'badge badge-neutral';
  if (score >= 85) return 'badge badge-good';
  if (score >= 75) return 'badge badge-mid';
  return 'badge badge-low';
}

export function StudentsListPage() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [search, setSearch] = useState('');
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

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.studentNumber.toLowerCase().includes(q) ||
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.course ?? '').toLowerCase().includes(q),
    );
  }, [students, search]);

  const classAverage = useMemo(() => {
    const graded = students.filter((s) => s.averageScore !== null);
    if (graded.length === 0) return null;
    const total = graded.reduce((sum, s) => sum + (s.averageScore ?? 0), 0);
    return (total / graded.length).toFixed(2);
  }, [students]);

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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">
            Manage student profiles, inspect subject grades, and track overall averages.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          + Add Student
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Students</div>
          <div className="stat-value">{students.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Students With Grades</div>
          <div className="stat-value">{students.filter((s) => s.gradeCount > 0).length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Overall Average</div>
          <div className="stat-value">{classAverage !== null ? `${classAverage}%` : '—'}</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="card">
        <div className="toolbar">
          <input
            type="search"
            className="input search-input"
            placeholder="Search by ID, name, email, or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="hint">
            Showing {filteredStudents.length} of {students.length} student(s)
          </span>
        </div>

        {loading ? (
          <div className="empty-state">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="empty-state">
            {students.length === 0
              ? 'No students found yet. Click "+ Add Student" to create one.'
              : 'No students match your search filter.'}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student #</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Course</th>
                  <th>Subjects</th>
                  <th>Average</th>
                  <th>Actions</th>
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
                    <td>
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