export type UserRole = "guest" | "pending" | "general_member" | "executive_member" | "admin";

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  password?: string;
  studentId: string;
  department: string;
  batch: string;
  phone?: string;
  role: UserRole;
  appliedRole: "Executive Member" | "General Member";
  appliedWing?: string;
  avatar?: string;
  registeredAt: string;
  approvedAt?: string;
  approvedBy?: string;
  adminNotes?: string;
  emailVerified?: boolean;
}

export interface AdminNotification {
  id: string;
  userId: string;
  userName: string;
  studentId: string;
  appliedRole: string;
  department: string;
  batch: string;
  message: string;
  timestamp: string;
  read: boolean;
}
