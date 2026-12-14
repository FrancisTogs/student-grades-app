import type {
  CreateGradePayload,
  Grade,
  StudentDetail,
  StudentPayload,
  StudentSummary,
  Subject,
  UpdateGradePayload,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const rawMessage = data?.message;
    const details = Array.isArray(rawMessage)
      ? rawMessage
      : typeof rawMessage === 'string'
        ? [rawMessage]
        : ['An unexpected error occurred.'];
    throw new ApiError(response.status, details[0], details);
  }

  return data as T;
}

export const api = {
  // Students
  getStudents: () => request<StudentSummary[]>('/students'),
  getStudent: (id: number) => request<StudentDetail>(`/students/${id}`),
  createStudent: (payload: StudentPayload) =>
    request<StudentSummary>('/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStudent: (id: number, payload: Partial<StudentPayload>) =>
    request<StudentSummary>(`/students/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteStudent: (id: number) =>
    request<{ message: string }>(`/students/${id}`, {
      method: 'DELETE',
    }),

  // Subjects
  getSubjects: () => request<Subject[]>('/subjects'),

  // Grades
  createGrade: (studentId: number, payload: CreateGradePayload) =>
    request<Grade>(`/students/${studentId}/grades`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateGrade: (studentId: number, gradeId: number, payload: UpdateGradePayload) =>
    request<Grade>(`/students/${studentId}/grades/${gradeId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteGrade: (studentId: number, gradeId: number) =>
    request<{ message: string }>(`/students/${studentId}/grades/${gradeId}`, {
      method: 'DELETE',
    }),
};