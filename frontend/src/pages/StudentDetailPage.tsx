import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { StudentFormModal } from '../components/StudentFormModal';
import type { StudentDetail, StudentPayload, Subject } from '../types';
import { exportStudentGradesCsv } from '../utils/export';

function getScoreBadgeClass(score: number): string {
  if (score >= 85) return 'badge badge-good';
  if (score >= 75) return 'badge badge-mid';
  return 'badge badge-low';
}

export function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const studentId = Number(id);

  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [printedAt, setPrintedAt] = useState('');

  // Student edit modal
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Add grade form state
  const [subjectName, setSubjectName] = useState('');
  const [score, setScore] = useState('');
  const [remarks, setRemarks] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [addingGrade, setAddingGrade] = useState(false);

  // Inline edit grade state
  const [editingGradeId, setEditingGradeId] = useState<number | null>(null);
  const [editScore, setEditScore] = useState('');
  const [editRemarks, setEditRemarks] = useState('');
  const [savingGrade, setSavingGrade] = useState(false);

  const loadData = useCallback(async () => {
    if (!Number.isInteger(studentId) || studentId <= 0) {
      setPageError('Invalid student ID.');
      setLoading(false);
      return;
    }

    try {
      setPageError(null);
      const [studentData, subjectsData] = await Promise.all([
        api.getStudent(studentId),
        api.getSubjects(),
      ]);
      setStudent(studentData);
      setSubjects(subjectsData);
    } catch (err) {
      setPageError(err instanceof ApiError ? err.message : 'Failed to load student details.');
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExportCsv = () => {
    if (!student) return;
    exportStudentGradesCsv(student);
  };

  const handlePrint = () => {
    setPrintedAt(new Date().toLocaleString());
    setTimeout(() => window.print(), 50);
  };

  const handleUpdateStudent = async (payload: StudentPayload) => {
    if (!student) return;
    await api.updateStudent(student.id, payload);
    setBannerMsg('Student details updated.');
    await loadData();
  };

  const handleDeleteStudent = async () => {
    if (!student) return;
    const confirmed = window.confirm(
      `Delete ${student.firstName} ${student.lastName}? All of their grades will also be removed.`,
    );
    if (!confirmed) return;

    try {
      await api.deleteStudent(student.id);
      navigate('/students');
    } catch (err) {
      setPageError(err instanceof ApiError ? err.message : 'Failed to delete student.');
    }
  };

  const handleAddGrade = async (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;

    const validationErrors: string[] = [];
    const trimmedSubject = subjectName.trim();
    const numericScore = Number(score);

    if (!trimmedSubject) {
      validationErrors.push('Please enter or select a subject name.');
    }
    if (score.trim() === '' || Number.isNaN(numericScore)) {
      validationErrors.push('Please enter a valid numeric score.');
    } else if (numericScore < 0 || numericScore > 100) {
      validationErrors.push('Score must be between 0 and 100.');
    }

    if (validationErrors.length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setAddingGrade(true);
    setFormErrors([]);
    setBannerMsg(null);

    try {
      await api.createGrade(student.id, {
        subjectName: trimmedSubject,
        score: numericScore,
        remarks: remarks.trim() || undefined,
      });
      setSubjectName('');
      setScore('');
      setRemarks('');
      setBannerMsg(`Added grade for "${trimmedSubject}".`);
      await loadData();
    } catch (err) {
      if (err instanceof ApiError) {
        setFormErrors(err.details);
      } else {
        setFormErrors(['Failed to add grade.']);
      }
    } finally {
      setAddingGrade(false);
    }
  };

  const startEditGrade = (gradeId: number, currentScore: number, currentRemarks: string | null) => {
    setEditingGradeId(gradeId);
    setEditScore(String(currentScore));
    setEditRemarks(currentRemarks ?? '');
    setFormErrors([]);
  };

  const handleSaveGradeEdit = async (gradeId: number) => {
    if (!student) return;
    const numericScore = Number(editScore);

    if (
      editScore.trim() === '' ||
      Number.isNaN(numericScore) ||
      numericScore < 0 ||
      numericScore > 100
    ) {
      setFormErrors(['Updated score must be a number between 0 and 100.']);
      return;
    }

    setSavingGrade(true);
    setFormErrors([]);

    try {
      await api.updateGrade(student.id, gradeId, {
        score: numericScore,
        remarks: editRemarks.trim() || null,
      });
      setEditingGradeId(null);
      setBannerMsg('Grade updated successfully.');
      await loadData();
    } catch (err) {
      setFormErrors(err instanceof ApiError ? err.details : ['Failed to update grade.']);
    } finally {
      setSavingGrade(false);
    }
  };

  const handleDeleteGrade = async (gradeId: number, subjName: string) => {
    if (!student) return;
    if (!window.confirm(`Remove grade for "${subjName}"?`)) return;

    try {
      await api.deleteGrade(student.id, gradeId);
      setBannerMsg(`Removed grade for "${subjName}".`);
      await loadData();
    } catch (err) {
      setPageError(err instanceof ApiError ? err.message : 'Failed to delete grade.');
    }
  };

  if (loading) {
    return <div className="empty-state">Loading student details...</div>;
  }

  if (pageError || !student) {
    return (
      <div className="card">
        <div className="alert alert-error">{pageError || 'Student not found.'}</div>
        <Link to="/students" className="btn btn-secondary">
          ← Back to Students
        </Link>
      </div>
    );
  }

  const gradedSubjectIds = new Set(student.grades.map((g) => g.subjectId));

  return (
    <div>
      <div className="print-only print-header">
        <h1>Student Grade Sheet</h1>
        <p className="print-meta">
          <strong>
            {student.firstName} {student.lastName}
          </strong>{' '}
          ({student.studentNumber}) · {student.email}
          {student.course ? ` · ${student.course}` : ''}
        </p>
        <p className="print-meta">Generated: {printedAt || new Date().toLocaleString()}</p>
      </div>

      <div className="no-print" style={{ marginBottom: '1rem' }}>
        <Link to="/students">← Back to All Students</Link>
      </div>

      <div className="page-header no-print">
        <div>
          <h1 className="page-title">
            {student.firstName} {student.lastName}
          </h1>
          <p className="page-subtitle">
            Student ID: <strong>{student.studentNumber}</strong> · {student.email}
            {student.course ? ` · ${student.course}` : ''}
          </p>
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
            Export CSV
          </button>
          <button type="button" className="btn btn-secondary" onClick={handlePrint}>
            Print Grade Sheet
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setIsEditOpen(true)}>
            Edit Student
          </button>
          <button type="button" className="btn btn-danger" onClick={handleDeleteStudent}>
            Delete Student
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Subjects Graded</div>
          <div className="stat-value">{student.gradeCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">General Average</div>
          <div className="stat-value">
            {student.averageScore !== null ? `${student.averageScore}%` : '—'}
          </div>
        </div>
      </div>

      {bannerMsg && <div className="alert alert-success no-print">{bannerMsg}</div>}

      <div className="card no-print">
        <h2 className="card-title">Add Grade for a Subject</h2>
        <p className="hint" style={{ marginTop: '-0.5rem', marginBottom: '1rem' }}>
          Type a brand-new subject name or choose from subjects already in the system.
        </p>

        {formErrors.length > 0 && (
          <div className="alert alert-error">
            <ul>
              {formErrors.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleAddGrade} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="subjectInput">Subject Name *</label>
              <input
                id="subjectInput"
                list="existing-subjects"
                className="input"
                placeholder="Type or select a subject..."
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                required
              />
              <datalist id="existing-subjects">
                {subjects.map((subj) => (
                  <option key={subj.id} value={subj.name} />
                ))}
              </datalist>
            </div>

            <div className="form-group">
              <label htmlFor="scoreInput">Score (0 - 100) *</label>
              <input
                id="scoreInput"
                type="number"
                step="any"
                min="0"
                max="100"
                className="input"
                placeholder="e.g. 91.5"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="remarksInput">Remarks (Optional)</label>
              <input
                id="remarksInput"
                className="input"
                placeholder="e.g. Passed with distinction"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
          </div>

          {subjects.length > 0 && (
            <div style={{ marginTop: '0.85rem' }}>
              <span className="hint">Quick-pick existing subject:</span>
              <div className="pill-list">
                {subjects.map((subj) => {
                  const alreadyGraded = gradedSubjectIds.has(subj.id);
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      className="pill-btn"
                      title={
                        alreadyGraded ? 'Already graded for this student' : `Select ${subj.name}`
                      }
                      style={alreadyGraded ? { opacity: 0.55 } : undefined}
                      onClick={() => setSubjectName(subj.name)}
                    >
                      {subj.name} {alreadyGraded ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ marginTop: '1.1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={addingGrade}>
              {addingGrade ? 'Adding Grade...' : '+ Add Grade'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 className="card-title">Grades per Subject ({student.grades.length})</h2>

        {student.grades.length === 0 ? (
          <div className="empty-state">
            No grades recorded yet for {student.firstName}. Use the form above to add one.
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Score</th>
                  <th>Remarks</th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {student.grades.map((grade) => {
                  const isEditing = editingGradeId === grade.id;
                  return (
                    <tr key={grade.id}>
                      <td>
                        <strong>{grade.subject.name}</strong>
                      </td>
                      <td>
                        {isEditing ? (
                          <input
                            type="number"
                            step="any"
                            min="0"
                            max="100"
                            className="input"
                            style={{ maxWidth: '110px' }}
                            value={editScore}
                            onChange={(e) => setEditScore(e.target.value)}
                          />
                        ) : (
                          <span className={getScoreBadgeClass(grade.score)}>{grade.score}%</span>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <input
                            className="input"
                            placeholder="Optional remarks"
                            value={editRemarks}
                            onChange={(e) => setEditRemarks(e.target.value)}
                          />
                        ) : (
                          grade.remarks || <span className="hint">—</span>
                        )}
                      </td>
                      <td className="no-print">
                        {isEditing ? (
                          <div className="actions-row">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              disabled={savingGrade}
                              onClick={() => handleSaveGradeEdit(grade.id)}
                            >
                              {savingGrade ? 'Saving...' : 'Save'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              disabled={savingGrade}
                              onClick={() => setEditingGradeId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="actions-row">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => startEditGrade(grade.id, grade.score, grade.remarks)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteGrade(grade.id, grade.subject.name)}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StudentFormModal
        isOpen={isEditOpen}
        initialData={student}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleUpdateStudent}
      />
    </div>
  );
}