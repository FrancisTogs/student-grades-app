import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { StudentPayload, StudentSummary } from '../types';

interface StudentFormModalProps {
  isOpen: boolean;
  initialData?: StudentSummary | null;
  onClose: () => void;
  onSubmit: (payload: StudentPayload) => Promise<void>;
}

export function StudentFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
}: StudentFormModalProps) {
  const [studentNumber, setStudentNumber] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStudentNumber(initialData?.studentNumber ?? '');
    setFirstName(initialData?.firstName ?? '');
    setLastName(initialData?.lastName ?? '');
    setEmail(initialData?.email ?? '');
    setCourse(initialData?.course ?? '');
    setErrors([]);
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors: string[] = [];

    if (!studentNumber.trim()) validationErrors.push('Student number is required.');
    if (!firstName.trim()) validationErrors.push('First name is required.');
    if (!lastName.trim()) validationErrors.push('Last name is required.');
    if (!email.trim()) {
      validationErrors.push('Email address is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      validationErrors.push('Please enter a valid email address.');
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors([]);

    try {
      await onSubmit({
        studentNumber: studentNumber.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        course: course.trim() || undefined,
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.details);
      } else {
        setErrors(['Failed to save student. Please verify the backend server is running.']);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialData ? 'Edit Student' : 'Add New Student'}</h2>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>

        {errors.length > 0 && (
          <div className="alert alert-error">
            <strong>Please fix the following:</strong>
            <ul>
              {errors.map((msg, idx) => (
                <li key={idx}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="studentNumber">Student Number *</label>
            <input
              id="studentNumber"
              className="input"
              placeholder="e.g. 2026-00105"
              value={studentNumber}
              onChange={(e) => setStudentNumber(e.target.value)}
              required
            />
          </div>

          <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
            <div className="form-group">
              <label htmlFor="firstName">First Name *</label>
              <input
                id="firstName"
                className="input"
                placeholder="e.g. Juan"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name *</label>
              <input
                id="lastName"
                className="input"
                placeholder="e.g. Dela Cruz"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="e.g. juan.delacruz@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="course">Course / Program (Optional)</label>
            <input
              id="course"
              className="input"
              placeholder="e.g. BS Computer Science"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : initialData ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}