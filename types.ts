
export type UserRole = 'admin' | 'viewer' | 'student';

export interface User {
  username: string;
  password?: string; // In real app, this should be hashed
  role: UserRole;
  assignedClasses?: string[]; // Array of class grades this user can view (e.g., ['Grade 10', 'Grade 11'])
  linkedStudentId?: string; // For Students: The ID of the student record this user belongs to
}

export interface AttendanceRecord {
  date: string; // ISO Date string YYYY-MM-DD
  status: 'Present' | 'Absent';
}

export interface PaymentSlip {
  receiptNo: string;
  generatedAt: string;
  url?: string; // Optional URL if we were uploading to cloud
}

export interface FeeRecord {
  month: string; // "January", "February", etc.
  year: number;  // 2025
  status: 'Paid' | 'Not Paid';
  amount: number;
  paidDate?: string;
  paymentSlip?: PaymentSlip; // NEW: Structured payment slip data
}

export interface TuteRecord {
  tuteId: string;
  title: string;
  issued: boolean;
  issuedDate?: string;
}

export interface Student {
  id: string; // studentId
  name: string;
  nic?: string;
  classGrade: string; 
  guardianName: string;
  phone: string;
  whatsapp?: string;
  address?: string;
  admissionDate: string;
  monthlyFeeAmount: number;
  
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  tutes: TuteRecord[];
  
  createdAt: string;
}

export interface TuteDefinition {
  id: string;
  title: string;
  classGrade: string;
  createdDate: string;
}

export type TabView = 'dashboard' | 'register' | 'attendance' | 'fees' | 'tutes' | 'students' | 'settings';
