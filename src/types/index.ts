export type UserRole = 'admin' | 'teacher' | 'student';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  createdAt: string;
}

export interface Student {
  uid: string;
  studentId: string;
  name: string;
  email: string;
  classId: string;
  parentName?: string;
  parentPhone?: string;
  address?: string;
  enrollmentDate: string;
}

export interface Teacher {
  uid: string;
  teacherId: string;
  name: string;
  email: string;
  subjects: string[];
  phone?: string;
  joiningDate: string;
}

export interface Class {
  id: string;
  name: string;
  section: string;
  classTeacherId?: string;
}

export interface AttendanceRecord {
  id?: string;
  date: string;
  classId: string;
  records: Record<string, 'present' | 'absent' | 'late'>;
}

export interface Result {
  id?: string;
  studentId: string;
  classId: string;
  subjectId: string;
  examName: string;
  marks: number;
  totalMarks: number;
  grade: string;
  date: string;
}

export interface FeeRecord {
  id?: string;
  studentId: string;
  amount: number;
  type: string;
  status: 'paid' | 'pending';
  date: string;
  transactionId?: string;
}
