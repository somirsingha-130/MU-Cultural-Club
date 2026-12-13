import React, { useState, useEffect } from "react";
import {
  X,
  ShieldCheck,
  Bell,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Sparkles,
  Award,
  ChevronRight,
  UserCheck,
  Search,
  Trash2,
} from "lucide-react";
import { UserAccount, AdminNotification } from "../types/auth";
import {
  getAllUsers,
  getAdminNotifications,
  saveAdminNotifications,
  approveUser,
  rejectUser,
  deleteMember,
} from "../services/authService";
import { DEFAULT_EXECUTIVE_MEMBERS, ExecutiveMember } from "../data/executiveData";

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAdminEmail: string;
}

export default function AdminPanelModal({ isOpen, onClose, currentAdminEmail }: AdminPanelModalProps) {
  const [tab, setTab] = useState<"pending" | "notifications" | "members">("pending");
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadData = () => {
    setUsers(getAllUsers());
    setNotifications(getAdminNotifications());
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const pendingUsers = users.filter((u) => u.role === "pending");
  const approvedUsers = users.filter((u) => u.role !== "pending");
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Mark all notifications as read
  const handleMarkAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    saveAdminNotifications(updated);
  };

  // Admin manually accepts registration as Executive Member
  const handleApproveExecutive = (user: UserAccount) => {
    const res = approveUser(user.id, "executive_member", currentAdminEmail);
    if (res.success) {
      // Also sync to Executive Committee list if not already present
      try {
        const raw = localStorage.getItem("mucc_executive_members");
        let list: ExecutiveMember[] = raw ? JSON.parse(raw) : [...DEFAULT_EXECUTIVE_MEMBERS];
        if (!list.some((m) => m.name.toLowerCase() === user.name.toLowerCase())) {
          const newExec: ExecutiveMember = {
            id: `ec-${Date.now()}`,
            name: user.name,
            role: (user.appliedWing ? `${user.appliedWing.toUpperCase()} LEAD` : "EXECUTIVE MEMBER"),
            dept: user.department.toUpperCase(),
            batch: user.batch.toUpperCase(),
            quote: user.adminNotes || "Dedicated to elevating cultural arts and student talent across Metropolitan University.",
            photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
            email: user.email,
            phone: user.phone || "+880 1234-567890",
            linkedin: "#",
          };
          list.push(newExec);
          localStorage.setItem("mucc_executive_members", JSON.stringify(list));
          window.dispatchEvent(new Event("mucc_executive_members_updated"));
        }
      } catch (err) {
        console.error("Failed to sync new executive member to committee list", err);
      }

      setActionSuccessMsg(`✓ Successfully confirmed ${user.name} as an Executive Member!`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
      loadData();
    }
  };

  // Admin manually accepts registration as General Member
  const handleApproveGeneral = (user: UserAccount) => {
    const res = approveUser(user.id, "general_member", currentAdminEmail);
    if (res.success) {
      setActionSuccessMsg(`✓ Successfully confirmed ${user.name} as a Verified Member!`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
      loadData();
    }
  };

  // Admin rejects registration
  const handleReject = (user: UserAccount) => {
    const res = rejectUser(user.id);
    if (res.success) {
      setActionSuccessMsg(`Application for ${user.name} removed.`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
      loadData();
    }
  };

  // Admin deletes an approved member
  const handleDeleteMember = (user: UserAccount) => {
    const res = deleteMember(user.id);
    if (res.success) {
      setConfirmDeleteId(null);
      setActionSuccessMsg(`Deleted member ${user.name}.`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
      loadData();
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9600,
        background: "rgba(7, 20, 78, 0.8)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "20px",
          width: "min(840px, 96%)",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div
          style={{
            background: "#0c1830",
            color: "#ffffff",
            padding: "20px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                background: "rgba(251, 191, 36, 0.15)",
                color: "#fbbf24",
                display: "grid",
                placeItems: "center",
                border: "1px solid rgba(251, 191, 36, 0.3)",
              }}
            >
              <ShieldCheck style={{ width: "24px", height: "24px" }} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>
                Executive Board &bull; Admin Approval Portal
              </h3>
              <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>
                Review, verify, and manually confirm executive candidates and member registrations.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              color: "#ffffff",
            }}
          >
            <X style={{ width: "16px", height: "16px" }} />
          </button>
        </div>

        {/* Action Toast Feedback */}
        {actionSuccessMsg && (
          <div
            style={{
              background: "#dcfce7",
              color: "#166534",
              borderBottom: "1px solid #bbf7d0",
              padding: "10px 24px",
              fontSize: "13px",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <CheckCircle style={{ width: "16px", height: "16px" }} />
            <span>{actionSuccessMsg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div
          style={{
            display: "flex",
            gap: "10px",
            padding: "12px 24px",
            background: "#f8fafc",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <button
            type="button"
            onClick={() => setTab("pending")}
            style={{
              background: tab === "pending" ? "#2563eb" : "transparent",
              color: tab === "pending" ? "#ffffff" : "#475569",
              border: "none",
              borderRadius: "20px",
              padding: "7px 16px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <UserCheck style={{ width: "14px", height: "14px" }} />
            <span>Pending Approvals</span>
            {pendingUsers.length > 0 && (
              <span
                style={{
                  background: tab === "pending" ? "#ffffff" : "#ef4444",
                  color: tab === "pending" ? "#2563eb" : "#ffffff",
                  fontSize: "10px",
                  fontWeight: 800,
                  padding: "1px 6px",
                  borderRadius: "10px",
                }}
              >
                {pendingUsers.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab("notifications")}
            style={{
              background: tab === "notifications" ? "#2563eb" : "transparent",
              color: tab === "notifications" ? "#ffffff" : "#475569",
              border: "none",
              borderRadius: "20px",
              padding: "7px 16px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <Bell style={{ width: "14px", height: "14px" }} />
            <span>Registration Alerts</span>
            {unreadCount > 0 && (
              <span
                style={{
                  background: tab === "notifications" ? "#ffffff" : "#f59e0b",
                  color: tab === "notifications" ? "#2563eb" : "#ffffff",
                  fontSize: "10px",
                  fontWeight: 800,
                  padding: "1px 6px",
                  borderRadius: "10px",
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab("members")}
            style={{
              background: tab === "members" ? "#2563eb" : "transparent",
              color: tab === "members" ? "#ffffff" : "#475569",
              border: "none",
              borderRadius: "20px",
              padding: "7px 16px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <Users style={{ width: "14px", height: "14px" }} />
            <span>Approved Members Directory ({approvedUsers.length})</span>
          </button>
        </div>

        {/* Tab 1: Pending Approvals */}
        {tab === "pending" && (
          <div style={{ padding: "20px 24px", overflowY: "auto", flexGrow: 1 }}>
            {pendingUsers.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem 1rem", color: "#64748b" }}>
                <CheckCircle style={{ width: "42px", height: "42px", color: "#16a34a", margin: "0 auto 12px" }} />
                <h4 style={{ margin: "0 0 6px", fontSize: "18px", fontWeight: 800, color: "#0c1830" }}>
                  All Registrations Reviewed!
                </h4>
                <p style={{ margin: 0, fontSize: "13px" }}>
                  No pending student or executive candidate registrations at this moment.
                </p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "16px" }}>
                <div style={{ fontSize: "13px", color: "#64748b" }}>
                  Review student credentials below. Click <strong>&quot;Accept as Executive Member&quot;</strong> to confirm
                  their executive leadership status, or <strong>&quot;Accept as General Member&quot;</strong> for verified club membership.
                </div>

                {pendingUsers.map((user) => (
                  <div
                    key={user.id}
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "18px 20px",
                      background: "#ffffff",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "10px" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                          <span
                            style={{
                              background: user.appliedRole === "Executive Member" ? "#fef3c7" : "#eff6ff",
                              color: user.appliedRole === "Executive Member" ? "#b45309" : "#2563eb",
                              fontSize: "11px",
                              fontWeight: 800,
                              padding: "2px 8px",
                              borderRadius: "12px",
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                            }}
                          >
                            Candidate: {user.appliedRole}
                          </span>
                          <span style={{ fontSize: "11px", color: "#94a3b8" }}>
                            Registered {new Date(user.registeredAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: "#0c1830" }}>
                          {user.name}
                        </h4>
                        <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, marginTop: "2px" }}>
                          {user.department} &bull; {user.batch} &bull; ID: <strong>{user.studentId}</strong>
                        </div>
                      </div>

                      <div style={{ fontSize: "12px", color: "#475569", textAlign: "right" }}>
                        <div>✉ {user.email}</div>
                        {user.phone && <div>📞 {user.phone}</div>}
                      </div>
                    </div>

                    {user.appliedWing && (
                      <div style={{ fontSize: "12px", color: "#334155", background: "#f8fafc", padding: "8px 12px", borderRadius: "8px" }}>
                        <strong>Applied Wing / Talent:</strong> {user.appliedWing}
                        {user.adminNotes && (
                          <div style={{ marginTop: "4px", fontStyle: "italic", color: "#475569" }}>
                            &ldquo;{user.adminNotes}&rdquo;
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Decision Buttons */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        gap: "10px",
                        borderTop: "1px solid #f1f5f9",
                        paddingTop: "12px",
                        flexWrap: "wrap",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleReject(user)}
                        style={{
                          background: "#fef2f2",
                          color: "#dc2626",
                          border: "1px solid #fecaca",
                          borderRadius: "8px",
                          padding: "8px 14px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Decline Application
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApproveGeneral(user)}
                        style={{
                          background: "#f1f5f9",
                          color: "#334155",
                          border: "1px solid #cbd5e1",
                          borderRadius: "8px",
                          padding: "8px 14px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Accept as General Member
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApproveExecutive(user)}
                        style={{
                          background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "8px",
                          padding: "8px 18px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          boxShadow: "0 2px 8px rgba(37,99,235,0.3)",
                        }}
                      >
                        <Award style={{ width: "14px", height: "14px", color: "#fef08a" }} />
                        <span>Confirm as Executive Member</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Registration Alerts */}
        {tab === "notifications" && (
          <div style={{ padding: "20px 24px", overflowY: "auto", flexGrow: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ fontSize: "13px", color: "#64748b" }}>
                Live event log of incoming student registrations and executive applications.
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2563eb",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Mark All as Read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
                No notifications logged.
              </div>
            ) : (
              <div style={{ display: "grid", gap: "10px" }}>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    style={{
                      background: n.read ? "#ffffff" : "#f0fdf4",
                      border: n.read ? "1px solid #e2e8f0" : "1px solid #bbf7d0",
                      borderRadius: "10px",
                      padding: "12px 16px",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "12px",
                    }}
                  >
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "50%",
                        background: n.read ? "#f1f5f9" : "#dcfce7",
                        color: n.read ? "#64748b" : "#16a34a",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Bell style={{ width: "15px", height: "15px" }} />
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", marginBottom: "2px" }}>
                        {n.message}
                      </div>
                      <div style={{ fontSize: "11px", color: "#64748b" }}>
                        Student ID: <strong>{n.studentId}</strong> &bull; {n.department} &bull;{" "}
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                    {!n.read && (
                      <span
                        style={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          background: "#16a34a",
                          flexShrink: 0,
                          marginTop: "6px",
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Approved Members Directory */}
        {tab === "members" && (
          <div style={{ padding: "20px 24px", overflowY: "auto", flexGrow: 1 }}>
            <div style={{ fontSize: "13px", color: "#64748b", marginBottom: "14px" }}>
              Active accounts registered in Metropolitan University Cultural Club.
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {approvedUsers.map((user) => (
                <div
                  key={user.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    background: "#ffffff",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#0c1830" }}>
                        {user.name}
                      </h4>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 800,
                          background:
                            user.role === "admin"
                              ? "#fee2e2"
                              : user.role === "executive_member"
                              ? "#fef3c7"
                              : "#eff6ff",
                          color:
                            user.role === "admin"
                              ? "#991b1b"
                              : user.role === "executive_member"
                              ? "#92400e"
                              : "#1e40af",
                          padding: "2px 8px",
                          borderRadius: "8px",
                          textTransform: "uppercase",
                        }}
                      >
                        {user.role === "admin"
                          ? "ADMIN"
                          : user.role === "executive_member"
                          ? "EXECUTIVE MEMBER"
                          : "VERIFIED MEMBER"}
                      </span>
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                      {user.email} &bull; {user.department} &bull; {user.studentId}
                    </div>
                  </div>

                  {user.role !== "admin" && (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                      {user.role === "executive_member" ? (
                        <button
                          type="button"
                          onClick={() => handleApproveGeneral(user)}
                          style={{
                            background: "#f1f5f9",
                            color: "#475569",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            padding: "5px 10px",
                            fontSize: "11px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Demote to General
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApproveExecutive(user)}
                          style={{
                            background: "#2563eb",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            padding: "5px 12px",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          Promote to Executive
                        </button>
                      )}

                      {confirmDeleteId === user.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleDeleteMember(user)}
                            style={{
                              background: "#dc2626",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "6px",
                              padding: "5px 10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            style={{
                              background: "#ffffff",
                              color: "#475569",
                              border: "1px solid #cbd5e1",
                              borderRadius: "6px",
                              padding: "5px 8px",
                              fontSize: "11px",
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(user.id)}
                          style={{
                            background: "#fef2f2",
                            color: "#dc2626",
                            border: "1px solid #fecaca",
                            borderRadius: "6px",
                            padding: "5px 10px",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <Trash2 style={{ width: "12px", height: "12px" }} />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            padding: "12px 24px",
            background: "#f8fafc",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "11px",
            color: "#64748b",
          }}
        >
          <span>Logged in as: <strong>{currentAdminEmail}</strong></span>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "6px",
              padding: "6px 16px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
}
