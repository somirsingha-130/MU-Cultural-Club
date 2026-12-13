import { UserAccount, AdminNotification, UserRole } from "../types/auth";

const USERS_STORAGE_KEY = "mucc_auth_users";
const CURRENT_USER_KEY = "mucc_current_user";
const NOTIFICATIONS_STORAGE_KEY = "mucc_admin_notifications";
const REJECTED_EMAILS_KEY = "mucc_rejected_user_emails";

function getRejectedEmails(): string[] {
  try {
    const raw = localStorage.getItem(REJECTED_EMAILS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function addRejectedEmail(email: string): void {
  try {
    const normalized = email.trim().toLowerCase();
    const list = getRejectedEmails();
    if (!list.includes(normalized)) {
      list.push(normalized);
      localStorage.setItem(REJECTED_EMAILS_KEY, JSON.stringify(list));
    }
  } catch (err) {
    console.error("Failed to save rejected email", err);
  }
}

function removeRejectedEmail(email: string): void {
  try {
    const normalized = email.trim().toLowerCase();
    const list = getRejectedEmails().filter((e) => e !== normalized);
    localStorage.setItem(REJECTED_EMAILS_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("Failed to update rejected emails", err);
  }
}

// Pre-seeded accounts
export const DEFAULT_ADMIN: UserAccount = {
  id: "user-admin-01",
  name: "Club Administrator",
  email: "admin@metrouni.edu.bd",
  password: "admin",
  studentId: "MU-ADMIN-01",
  department: "Office of Student Affairs",
  batch: "Executive Staff",
  phone: "+880 1712-345678",
  role: "admin",
  appliedRole: "Executive Member",
  registeredAt: "2026-01-01T10:00:00.000Z",
  approvedAt: "2026-01-01T10:00:00.000Z",
};

export const DEFAULT_DEMO_USER: UserAccount = {
  id: "user-demo-01",
  name: "Demo Member",
  email: "demo.user@metrouni.edu.bd",
  password: "user123",
  studentId: "231-115-010",
  department: "Dept. of Computer Science & Engineering",
  batch: "57th Batch",
  phone: "+880 1700-112233",
  role: "general_member",
  appliedRole: "General Member",
  appliedWing: "Music (Vocal & Instruments)",
  registeredAt: "2026-01-05T10:00:00.000Z",
  approvedAt: "2026-01-05T10:05:00.000Z",
  approvedBy: "admin@metrouni.edu.bd",
};

export const INITIAL_SEEDED_USERS: UserAccount[] = [
  DEFAULT_ADMIN,
  DEFAULT_DEMO_USER,
  {
    id: "user-sample-02",
    name: "Tanvir Ahmed Shanto",
    email: "shanto@metrouni.edu.bd",
    password: "password123",
    studentId: "211-115-052",
    department: "Dept. of English",
    batch: "52nd Batch",
    phone: "+880 1711-223344",
    role: "executive_member",
    appliedRole: "Executive Member",
    appliedWing: "Leadership & Cultural Governance",
    registeredAt: "2026-02-10T12:30:00.000Z",
    approvedAt: "2026-02-11T09:00:00.000Z",
    approvedBy: "admin@metrouni.edu.bd",
  },
  {
    id: "user-sample-03",
    name: "Farhan Kabir",
    email: "farhan.cse@metrouni.edu.bd",
    password: "password123",
    studentId: "231-115-089",
    department: "Dept. of CSE",
    batch: "57th Batch",
    phone: "+880 1822-445566",
    role: "pending",
    appliedRole: "Executive Member",
    appliedWing: "Technical & Stage Audio Lead",
    registeredAt: "2026-11-01T08:15:00.000Z",
    adminNotes: "Applicant for 2026-2027 Executive Committee. Experienced in stage sound mixing and event logistics.",
  },
  {
    id: "user-sample-04",
    name: "Sadia Chowdhury",
    email: "sadia.bba@metrouni.edu.bd",
    password: "password123",
    studentId: "232-116-012",
    department: "Dept. of Business Administration",
    batch: "58th Batch",
    phone: "+880 1933-778899",
    role: "pending",
    appliedRole: "General Member",
    appliedWing: "Classical & Contemporary Dance",
    registeredAt: "2026-11-01T09:40:00.000Z",
    adminNotes: "Trained classical Kathak dancer, seeking to perform in upcoming Basanta Utsav.",
  },
  {
    id: "user-sample-05",
    name: "Nafis Iqbal",
    email: "nafis.member@metrouni.edu.bd",
    password: "password123",
    studentId: "223-115-034",
    department: "Dept. of EEE",
    batch: "55th Batch",
    phone: "+880 1611-998877",
    role: "general_member",
    appliedRole: "General Member",
    appliedWing: "Music (Vocal & Instruments)",
    registeredAt: "2026-03-01T10:00:00.000Z",
    approvedAt: "2026-03-02T11:00:00.000Z",
    approvedBy: "admin@metrouni.edu.bd",
  },
];

export const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: "notif-01",
    userId: "user-sample-03",
    userName: "Farhan Kabir",
    studentId: "231-115-089",
    appliedRole: "Executive Member",
    department: "Dept. of CSE",
    batch: "57th Batch",
    message: "New Executive Member candidate registration awaiting your confirmation.",
    timestamp: "2026-11-01T08:15:00.000Z",
    read: false,
  },
  {
    id: "notif-02",
    userId: "user-sample-04",
    userName: "Sadia Chowdhury",
    studentId: "232-116-012",
    appliedRole: "General Member",
    department: "Dept. of Business Administration",
    batch: "58th Batch",
    message: "New student registration for Dance Wing awaiting club approval.",
    timestamp: "2026-11-01T09:40:00.000Z",
    read: false,
  },
];

// Read all users from localStorage
export function getAllUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const rejectedEmails = getRejectedEmails();
        let updated = false;
        // One-time cleanup of stale dummy-password seeded entry so user can sign in with own password
        const migratedKey = "mucc_cleared_seeded_somir_v1";
        let finalParsed = parsed;
        if (!localStorage.getItem(migratedKey)) {
          finalParsed = parsed.filter(
            (u: UserAccount) => !(u.id === "user-somir-01" && u.password === "password123")
          );
          if (finalParsed.length !== parsed.length) {
            updated = true;
          }
          localStorage.setItem(migratedKey, "1");
        }

        for (const seeded of INITIAL_SEEDED_USERS) {
          const seededEmail = seeded.email.toLowerCase();
          if (rejectedEmails.includes(seededEmail)) continue;
          const existingIdx = finalParsed.findIndex(
            (u: UserAccount) => u.email.toLowerCase() === seededEmail
          );
          if (existingIdx === -1) {
            finalParsed.push(seeded);
            updated = true;
          }
        }
        if (updated) saveUsers(finalParsed);
        return finalParsed;
      }
    }
  } catch (err) {
    console.error("Failed to parse users from localStorage", err);
  }
  // Initialize with seeded users
  saveUsers(INITIAL_SEEDED_USERS);
  return INITIAL_SEEDED_USERS;
}

// Save all users
export function saveUsers(users: UserAccount[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (err) {
    console.error("Failed to save users to localStorage", err);
  }
}

// Current logged in user
export function getCurrentUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Fetch fresh state from all users to ensure updated role
      const all = getAllUsers();
      const fresh = all.find((u) => u.id === parsed.id || u.email.toLowerCase() === parsed.email.toLowerCase());
      if (fresh && fresh.role !== "pending") {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(fresh));
        return fresh;
      }
      // Clear stale/deleted/declined/pending session
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  } catch (err) {
    console.error("Failed to get current user", err);
  }
  return null;
}

export function setCurrentUser(user: UserAccount | null): void {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    window.dispatchEvent(new Event("mucc_auth_state_changed"));
  } catch (err) {
    console.error("Failed to set current user", err);
  }
}

// Notifications
export function getAdminNotifications(): AdminNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error("Failed to parse notifications", err);
  }
  saveAdminNotifications(INITIAL_NOTIFICATIONS);
  return INITIAL_NOTIFICATIONS;
}

export function saveAdminNotifications(notifs: AdminNotification[]): void {
  try {
    localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifs));
  } catch (err) {
    console.error("Failed to save notifications", err);
  }
}

export function checkRegistrationAvailability(
  email: string,
  studentId: string
): { available: boolean; error?: string } {
  const users = getAllUsers();
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedStudentId = studentId.trim();

  const existing = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail || u.studentId.trim() === normalizedStudentId
  );

  if (existing) {
    return {
      available: false,
      error: `An account with email (${email}) or Student ID (${studentId}) already exists.`,
    };
  }
  return { available: true };
}

// Register user directly (without mail verification)
export function registerUser(data: {
  name: string;
  email: string;
  password?: string;
  studentId: string;
  department: string;
  batch: string;
  phone?: string;
  appliedRole: "Executive Member" | "General Member";
  appliedWing?: string;
  statement?: string;
}): { success: boolean; user?: UserAccount; error?: string } {
  const availability = checkRegistrationAvailability(data.email, data.studentId);
  if (!availability.available) {
    return {
      success: false,
      error: availability.error,
    };
  }

  // Allow previously declined email to re-register cleanly
  removeRejectedEmail(data.email);

  const newUser: UserAccount = {
    id: `user-${Date.now()}`,
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    password: data.password || "password123",
    studentId: data.studentId.trim(),
    department: data.department.trim(),
    batch: data.batch.trim(),
    phone: data.phone?.trim() || "",
    role: "pending", // Starts as pending until confirmed by admin
    appliedRole: data.appliedRole,
    appliedWing: data.appliedWing || "General Cultural Wing",
    registeredAt: new Date().toISOString(),
    adminNotes: data.statement || "",
  };

  const users = getAllUsers();
  users.push(newUser);
  saveUsers(users);

  // Create an admin notification
  const notifs = getAdminNotifications();
  const newNotif: AdminNotification = {
    id: `notif-${Date.now()}`,
    userId: newUser.id,
    userName: newUser.name,
    studentId: newUser.studentId,
    appliedRole: newUser.appliedRole,
    department: newUser.department,
    batch: newUser.batch,
    message: `${newUser.name} (${newUser.department}, ${newUser.batch}) registered for ${newUser.appliedRole}. Approval required.`,
    timestamp: new Date().toISOString(),
    read: false,
  };
  notifs.unshift(newNotif);
  saveAdminNotifications(notifs);

  // Dispatch custom event for real-time UI updates
  window.dispatchEvent(new Event("mucc_notification_added"));

  return { success: true, user: newUser };
}

// Direct Login (requires existing approved account; blocks declined & pending registrations)
export function loginUser(
  email: string,
  password: string
): {
  success: boolean;
  user?: UserAccount;
  error?: string;
} {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { success: false, error: "Please enter a valid email address." };
  }
  if (!password) {
    return { success: false, error: "Please enter your password." };
  }

  // Block emails whose registration was declined or deleted by Admin (until re-registered & approved)
  const rejectedEmails = getRejectedEmails();
  if (rejectedEmails.includes(normalizedEmail)) {
    return {
      success: false,
      error: "Your registration was declined by the Admin. Please submit a new registration if you wish to apply again.",
    };
  }

  const users = getAllUsers();
  const existingUser = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!existingUser) {
    return {
      success: false,
      error: "No account found with this email. Please register first or use Demo Sign-In.",
    };
  }

  if (existingUser.password && existingUser.password !== password) {
    return {
      success: false,
      error:
        existingUser.role === "admin"
          ? "Incorrect admin password. Please try again."
          : "Incorrect password for this account. Please try again.",
    };
  }

  // Block pending registrations until Admin approves
  if (existingUser.role === "pending") {
    return {
      success: false,
      error: "Your registration is awaiting Admin approval. Once the Admin confirms your account, you will be able to sign in.",
    };
  }

  // Only approved members and admins can sign in
  if (
    existingUser.role !== "admin" &&
    existingUser.role !== "executive_member" &&
    existingUser.role !== "general_member"
  ) {
    return {
      success: false,
      error: "Access restricted: Only approved General Members, Executive Members, and Admins can sign in.",
    };
  }

  setCurrentUser(existingUser);
  return { success: true, user: existingUser };
}

// One-click Demo Admin Sign In
export function loginAsDemoAdmin(): UserAccount {
  const users = getAllUsers();
  const admin = users.find((u) => u.role === "admin") || DEFAULT_ADMIN;
  setCurrentUser(admin);
  return admin;
}

// One-click Demo User Sign In
export function loginAsDemoUser(): UserAccount {
  removeRejectedEmail(DEFAULT_DEMO_USER.email);
  const users = getAllUsers();
  let demoUser = users.find(
    (u) => u.email.toLowerCase() === DEFAULT_DEMO_USER.email.toLowerCase()
  );

  if (!demoUser) {
    demoUser = { ...DEFAULT_DEMO_USER };
    users.push(demoUser);
    saveUsers(users);
  } else if (demoUser.role === "pending") {
    demoUser = { ...demoUser, role: "general_member" };
    const idx = users.findIndex((u) => u.id === demoUser!.id);
    if (idx !== -1) {
      users[idx] = demoUser;
      saveUsers(users);
    }
  }

  setCurrentUser(demoUser);
  return demoUser;
}

// Check if user has permission to visit the gallery
export function canAccessGallery(user: UserAccount | null): boolean {
  if (!user) return false;
  return (
    user.role === "admin" ||
    user.role === "executive_member" ||
    user.role === "general_member"
  );
}

// Check if user is authorized to download or save pictures
export function isAuthorizedToDownload(user: UserAccount | null): boolean {
  if (!user) return false;
  return (
    user.role === "admin" ||
    user.role === "executive_member" ||
    user.role === "general_member"
  );
}

// Approve User manually by Admin
export function approveUser(
  userId: string,
  confirmedRole: "executive_member" | "general_member",
  adminEmail: string
): { success: boolean; user?: UserAccount; error?: string } {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { success: false, error: "User not found" };

  users[idx].role = confirmedRole;
  users[idx].approvedAt = new Date().toISOString();
  users[idx].approvedBy = adminEmail;

  saveUsers(users);

  // If this user is currently logged in, update session
  const current = getCurrentUser();
  if (current && current.id === userId) {
    setCurrentUser(users[idx]);
  }

  window.dispatchEvent(new Event("mucc_users_updated"));
  return { success: true, user: users[idx] };
}

// Reject or Delete User/Member by Admin
export function rejectUser(userId: string): { success: boolean; error?: string } {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { success: false, error: "User not found" };

  const targetUser = users[idx];
  if (targetUser.role === "admin") {
    return { success: false, error: "Administrator account cannot be deleted." };
  }

  addRejectedEmail(targetUser.email);

  users.splice(idx, 1);
  saveUsers(users);

  // Also remove from synced executive committee list if present
  try {
    const rawExec = localStorage.getItem("mucc_executive_members");
    if (rawExec) {
      const parsedExec = JSON.parse(rawExec);
      if (Array.isArray(parsedExec)) {
        const filteredExec = parsedExec.filter(
          (m: { email?: string }) =>
            !m.email || m.email.toLowerCase() !== targetUser.email.toLowerCase()
        );
        if (filteredExec.length !== parsedExec.length) {
          localStorage.setItem("mucc_executive_members", JSON.stringify(filteredExec));
          window.dispatchEvent(new Event("mucc_executive_members_updated"));
        }
      }
    }
  } catch (err) {
    console.error("Failed to sync member deletion with executive list", err);
  }

  // Mark any matching registration notifications as read / handled
  const notifs = getAdminNotifications().map((n) =>
    n.userId === userId ? { ...n, read: true } : n
  );
  saveAdminNotifications(notifs);
  window.dispatchEvent(new Event("mucc_notification_added"));

  // If current session was this user, log them out
  const current = getCurrentUser();
  if (
    current &&
    (current.id === userId || current.email.toLowerCase() === targetUser.email.toLowerCase())
  ) {
    setCurrentUser(null);
  }

  window.dispatchEvent(new Event("mucc_users_updated"));
  return { success: true };
}

export function deleteMember(userId: string): { success: boolean; error?: string } {
  return rejectUser(userId);
}
