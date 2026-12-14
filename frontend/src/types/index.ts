export interface Subject {
  id: number;
  name: string;
  createdAt: string;
  _count?: {
    grades: number;
  };
}

export interface Grade {
  id: number;
  studentId: number;
  subjectId: number;
  score: number;
  remarks: string | null;
  createdAt: string;
  updatedAt: string;
  subject: {
    id: number;
    name: string;
  };
}

export interface StudentSummary {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  course: string | null;
  createdAt: string;
  updatedAt: string;
  gradeCount: number;
  averageScore: number | null;
}

export interface StudentDetail extends StudentSummary {
  grades: Grade[];
}

export interface StudentPayload {
  studentNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  course?: string;
}

export interface CreateGradePayload {
  subjectName: string;
  score: number;
  remarks?: string;
}

export interface UpdateGradePayload {
  score?: number;
  remarks?: string | null;
}