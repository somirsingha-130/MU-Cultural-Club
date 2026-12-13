import React, { useState, useEffect } from "react";
import {
  Bell,
  Users,
  CheckCircle,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Megaphone,
  Save,
  RotateCcw,
  Eye,
  UserCheck,
  Award,
  Clock,
  ArrowLeft,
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
import {
  NoticeConfig,
  getNoticeConfig,
  saveNoticeConfig,
  resetNoticeConfig,
} from "../services/noticeService";
import { DEFAULT_EXECUTIVE_MEMBERS, ExecutiveMember } from "../data/executiveData";

interface ManagementPortalProps {
  currentUser: UserAccount | null;
  onNavigateHome: () => void;
  onOpenExecutivePage: () => void;
}

export default function ManagementPortal({
  currentUser,
  onNavigateHome,
  onOpenExecutivePage,
}: ManagementPortalProps) {
  const [activeTab, setActiveTab] = useState<"notifications" | "registrations">("notifications");

  // Notice & Notification Bar configuration state
  const [noticeConfig, setNoticeConfig] = useState<NoticeConfig>(() => getNoticeConfig());
  const [noticeFeedback, setNoticeFeedback] = useState<string | null>(null);

  // Registration & Admin Notifications state
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<AdminNotification[]>([]);
  const [regSubTab, setRegSubTab] = useState<"pending" | "completed" | "alerts">("pending");
  const [regFeedback, setRegFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadRegistrationData = () => {
    setUsers(getAllUsers());
    setAdminNotifications(getAdminNotifications());
  };

  useEffect(() => {
    loadRegistrationData();

    const handleSync = () => {
      loadRegistrationData();
    };
    const handleNoticeSync = () => {
      setNoticeConfig(getNoticeConfig());
    };

    window.addEventListener("mucc_users_updated", handleSync);
    window.addEventListener("mucc_notification_added", handleSync);
    window.addEventListener("mucc_notice_updated", handleNoticeSync);

    return () => {
      window.removeEventListener("mucc_users_updated", handleSync);
      window.removeEventListener("mucc_notification_added", handleSync);
      window.removeEventListener("mucc_notice_updated", handleNoticeSync);
    };
  }, []);

  // Strict Admin Guard
  if (!currentUser || currentUser.role !== "admin") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-slate-50 px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-lg">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
            <ShieldCheck size={28} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Admin Access Required</h2>
          <p className="text-sm text-slate-600 mb-6">
            The Management Portal is restricted to Club Administrators only.
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Return to Main Site
          </button>
        </div>
      </div>
    );
  }

  const adminEmail = currentUser.email || "admin@metrouni.edu.bd";
  const pendingUsers = users.filter((u) => u.role === "pending");
  const completedUsers = users.filter((u) => u.role !== "pending");
  const unreadAlertCount = adminNotifications.filter((n) => !n.read).length;

  // Save Notice Bar & Alert Banner changes
  const handleSaveNotice = (e: React.FormEvent) => {
    e.preventDefault();
    saveNoticeConfig(noticeConfig, "Club Administrator");
    setNoticeFeedback("Notification & Notice Bar updated live!");
    setTimeout(() => setNoticeFeedback(null), 3500);
  };

  const handleResetNotice = () => {
    if (window.confirm("Reset Notice Bar and Alert Banner back to default announcements?")) {
      const reset = resetNoticeConfig();
      setNoticeConfig(reset);
      setNoticeFeedback("Notice settings reset to defaults.");
      setTimeout(() => setNoticeFeedback(null), 3000);
    }
  };

  // Mark all registration notifications as read
  const handleMarkAllAlertsRead = () => {
    const updated = adminNotifications.map((n) => ({ ...n, read: true }));
    setAdminNotifications(updated);
    saveAdminNotifications(updated);
    window.dispatchEvent(new Event("mucc_notification_added"));
  };

  // Approve user as Executive Member
  const handleApproveExecutive = (user: UserAccount) => {
    const res = approveUser(user.id, "executive_member", adminEmail);
    if (res.success) {
      try {
        const raw = localStorage.getItem("mucc_executive_members");
        const list: ExecutiveMember[] = raw ? JSON.parse(raw) : [...DEFAULT_EXECUTIVE_MEMBERS];
        if (!list.some((m) => m.name.toLowerCase() === user.name.toLowerCase())) {
          const newExec: ExecutiveMember = {
            id: `ec-${Date.now()}`,
            name: user.name,
            role: user.appliedWing ? `${user.appliedWing.toUpperCase()} LEAD` : "EXECUTIVE MEMBER",
            dept: user.department.toUpperCase(),
            batch: user.batch.toUpperCase(),
            quote:
              user.adminNotes ||
              "Dedicated to elevating cultural arts and student talent across Metropolitan University.",
            photo:
              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
            email: user.email,
            phone: user.phone || "+880 1234-567890",
            linkedin: "#",
          };
          list.push(newExec);
          localStorage.setItem("mucc_executive_members", JSON.stringify(list));
          window.dispatchEvent(new Event("mucc_executive_members_updated"));
        }
      } catch (err) {
        console.error("Failed to sync new executive member", err);
      }

      setRegFeedback(`Confirmed ${user.name} as Executive Member.`);
      setTimeout(() => setRegFeedback(null), 3500);
      loadRegistrationData();
    }
  };

  // Approve user as General Member
  const handleApproveGeneral = (user: UserAccount) => {
    const res = approveUser(user.id, "general_member", adminEmail);
    if (res.success) {
      setRegFeedback(`Confirmed ${user.name} as General Member.`);
      setTimeout(() => setRegFeedback(null), 3500);
      loadRegistrationData();
    }
  };

  // Decline / Remove registration
  const handleReject = (user: UserAccount) => {
    const res = rejectUser(user.id);
    if (res.success) {
      setRegFeedback(`Declined and removed registration for ${user.name}.`);
      setTimeout(() => setRegFeedback(null), 3500);
      loadRegistrationData();
    }
  };

  // Delete approved member
  const handleDeleteMember = (user: UserAccount) => {
    const res = deleteMember(user.id);
    if (res.success) {
      setConfirmDeleteId(null);
      setRegFeedback(`Deleted member ${user.name} from the portal.`);
      setTimeout(() => setRegFeedback(null), 3500);
      loadRegistrationData();
    } else if (res.error) {
      setRegFeedback(res.error);
      setTimeout(() => setRegFeedback(null), 3500);
    }
  };

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen flex flex-col font-sans">
      {/* ==================== ADMIN PORTAL HEADER ==================== */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-amber-400 p-2 rounded-xl shadow-xs flex items-center justify-center">
              <ShieldCheck size={20} />
            </div>
            <div>
              <span className="font-bold text-base sm:text-lg text-slate-900 block leading-tight">
                Admin Management Portal
              </span>
              <span className="text-xs text-slate-500">
                Notifications &amp; Member Registrations
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("notifications")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer flex items-center gap-2 ${
                activeTab === "notifications"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Megaphone size={15} />
              <span>Notification Updates</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("registrations")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer flex items-center gap-2 ${
                activeTab === "registrations"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Users size={15} />
              <span>Registrations</span>
              {pendingUsers.length > 0 && (
                <span className="bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {pendingUsers.length}
                </span>
              )}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenExecutivePage}
              className="text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg transition cursor-pointer hidden sm:inline-flex items-center gap-1.5"
            >
              <span>Edit Executive Committee</span>
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="text-xs font-bold text-slate-700 hover:text-indigo-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} />
              <span>Main Site</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden border-t border-slate-100 px-4 py-2 flex gap-2 bg-slate-50">
          <button
            type="button"
            onClick={() => setActiveTab("notifications")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              activeTab === "notifications"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Notification Updates
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("registrations")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              activeTab === "registrations"
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 border border-slate-200"
            }`}
          >
            Registrations ({pendingUsers.length} Pending)
          </button>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full space-y-6">
        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("notifications")}
            className={`text-left p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "notifications"
                ? "bg-indigo-900 text-white border-indigo-800 shadow-md"
                : "bg-white text-slate-800 border-slate-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  activeTab === "notifications" ? "text-indigo-200" : "text-slate-400"
                }`}
              >
                Notice &amp; Notifications
              </span>
              <Megaphone size={16} className={activeTab === "notifications" ? "text-amber-300" : "text-indigo-600"} />
            </div>
            <div className="text-lg font-bold">
              {noticeConfig.marqueeEnabled ? "Notice Bar Active" : "Notice Bar Hidden"}
            </div>
            <p className={`text-xs mt-1 ${activeTab === "notifications" ? "text-indigo-200" : "text-slate-500"}`}>
              Update marquee announcements &amp; alerts
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("registrations");
              setRegSubTab("pending");
            }}
            className={`text-left p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "registrations" && regSubTab === "pending"
                ? "bg-indigo-900 text-white border-indigo-800 shadow-md"
                : "bg-white text-slate-800 border-slate-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  activeTab === "registrations" && regSubTab === "pending"
                    ? "text-indigo-200"
                    : "text-slate-400"
                }`}
              >
                Sent Registrations (Pending)
              </span>
              <Clock size={16} className={activeTab === "registrations" && regSubTab === "pending" ? "text-amber-300" : "text-amber-600"} />
            </div>
            <div className="text-2xl font-extrabold">{pendingUsers.length}</div>
            <p
              className={`text-xs mt-1 ${
                activeTab === "registrations" && regSubTab === "pending"
                  ? "text-indigo-200"
                  : "text-slate-500"
              }`}
            >
              Waiting for Admin confirmation
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("registrations");
              setRegSubTab("completed");
            }}
            className={`text-left p-5 rounded-2xl border transition cursor-pointer ${
              activeTab === "registrations" && regSubTab === "completed"
                ? "bg-indigo-900 text-white border-indigo-800 shadow-md"
                : "bg-white text-slate-800 border-slate-200 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  activeTab === "registrations" && regSubTab === "completed"
                    ? "text-indigo-200"
                    : "text-slate-400"
                }`}
              >
                Completed Registrations
              </span>
              <CheckCircle size={16} className={activeTab === "registrations" && regSubTab === "completed" ? "text-emerald-300" : "text-emerald-600"} />
            </div>
            <div className="text-2xl font-extrabold">{completedUsers.length}</div>
            <p
              className={`text-xs mt-1 ${
                activeTab === "registrations" && regSubTab === "completed"
                  ? "text-indigo-200"
                  : "text-slate-500"
              }`}
            >
              Confirmed General &amp; Executive members
            </p>
          </button>
        </div>

        {/* ==================== TAB 1: NOTIFICATION & NOTICE BAR UPDATE ==================== */}
        {activeTab === "notifications" && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3 bg-slate-900 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/10">
                  <Megaphone size={20} className="text-amber-300" />
                </div>
                <div>
                  <h1 className="text-lg font-bold">Notification &amp; Notice Bar Controls</h1>
                  <p className="text-xs text-slate-300">
                    Only Admin can edit or publish site-wide notice announcements
                  </p>
                </div>
              </div>
            </div>

            {noticeFeedback && (
              <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                <span>{noticeFeedback}</span>
              </div>
            )}

            <form onSubmit={handleSaveNotice} className="p-6 space-y-6">
              {/* Top Marquee Notice */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Megaphone size={17} className="text-indigo-600" />
                    <h2 className="font-bold text-slate-900 text-sm">
                      Top Scrolling Notice Bar
                    </h2>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noticeConfig.marqueeEnabled}
                      onChange={(e) =>
                        setNoticeConfig({ ...noticeConfig, marqueeEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-indigo-600"
                    />
                    <span>Show Notice Bar</span>
                  </label>
                </div>

                {noticeConfig.marqueeEnabled && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Badge Label
                        </label>
                        <input
                          type="text"
                          value={noticeConfig.marqueeBadge}
                          onChange={(e) =>
                            setNoticeConfig({ ...noticeConfig, marqueeBadge: e.target.value })
                          }
                          placeholder="📢 NOTICE"
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Scroll Speed
                        </label>
                        <select
                          value={noticeConfig.marqueeSpeedSeconds}
                          onChange={(e) =>
                            setNoticeConfig({
                              ...noticeConfig,
                              marqueeSpeedSeconds: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                        >
                          <option value={18}>Fast (18s)</option>
                          <option value={28}>Normal (28s)</option>
                          <option value={40}>Relaxed (40s)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Announcement Message
                      </label>
                      <textarea
                        rows={3}
                        value={noticeConfig.marqueeText}
                        onChange={(e) =>
                          setNoticeConfig({ ...noticeConfig, marqueeText: e.target.value })
                        }
                        placeholder="Enter announcement text..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Optional Alert Banner */}
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell size={17} className="text-amber-600" />
                    <h2 className="font-bold text-slate-900 text-sm">
                      Secondary Alert Banner (Optional)
                    </h2>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={noticeConfig.alertBannerEnabled}
                      onChange={(e) =>
                        setNoticeConfig({ ...noticeConfig, alertBannerEnabled: e.target.checked })
                      }
                      className="w-4 h-4 accent-amber-600"
                    />
                    <span>Show Alert Banner</span>
                  </label>
                </div>

                {noticeConfig.alertBannerEnabled && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-amber-900 mb-1">Icon</label>
                        <input
                          type="text"
                          value={noticeConfig.alertBannerIcon}
                          onChange={(e) =>
                            setNoticeConfig({ ...noticeConfig, alertBannerIcon: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm text-center"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-bold text-amber-900 mb-1">
                          Alert Headline
                        </label>
                        <input
                          type="text"
                          value={noticeConfig.alertBannerTitle}
                          onChange={(e) =>
                            setNoticeConfig({ ...noticeConfig, alertBannerTitle: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-amber-900 mb-1">
                        Alert Message
                      </label>
                      <textarea
                        rows={2}
                        value={noticeConfig.alertBannerMessage}
                        onChange={(e) =>
                          setNoticeConfig({ ...noticeConfig, alertBannerMessage: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-amber-900 mb-1">
                          Action Link Label
                        </label>
                        <input
                          type="text"
                          value={noticeConfig.alertBannerLinkText}
                          onChange={(e) =>
                            setNoticeConfig({ ...noticeConfig, alertBannerLinkText: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-amber-900 mb-1">
                          Target Section
                        </label>
                        <select
                          value={noticeConfig.alertBannerLinkTarget}
                          onChange={(e) =>
                            setNoticeConfig({
                              ...noticeConfig,
                              alertBannerLinkTarget: e.target.value,
                            })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-sm"
                        >
                          <option value="#activities">Club Activities (#activities)</option>
                          <option value="#committee">Executive Committee (#committee)</option>
                          <option value="#gallery">Photo Gallery (#gallery)</option>
                          <option value="#contact">Contact (#contact)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Live Preview */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <Eye size={14} />
                  <span>LIVE PREVIEW</span>
                </div>
                {noticeConfig.marqueeEnabled && (
                  <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white px-3 py-2 rounded-lg text-xs flex items-center gap-2 overflow-hidden">
                    <span className="bg-indigo-900/40 px-2 py-0.5 rounded font-bold shrink-0">
                      {noticeConfig.marqueeBadge || "📢 NOTICE"}
                    </span>
                    <span className="truncate">{noticeConfig.marqueeText}</span>
                  </div>
                )}
                {noticeConfig.alertBannerEnabled && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 rounded-lg text-xs flex items-center gap-2 flex-wrap">
                    <span>{noticeConfig.alertBannerIcon}</span>
                    <span className="font-bold">{noticeConfig.alertBannerTitle}</span>
                    <span>{noticeConfig.alertBannerMessage}</span>
                    <span className="underline font-bold text-amber-700">
                      {noticeConfig.alertBannerLinkText}
                    </span>
                  </div>
                )}
                {!noticeConfig.marqueeEnabled && !noticeConfig.alertBannerEnabled && (
                  <p className="text-xs text-slate-400 italic">Both notice banners are currently hidden.</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleResetNotice}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Save size={15} />
                  <span>Save &amp; Publish Notice</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ==================== TAB 2: REGISTRATIONS (SENT & COMPLETED) ==================== */}
        {activeTab === "registrations" && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white/10">
                  <UserCheck size={20} className="text-amber-300" />
                </div>
                <div>
                  <h1 className="text-lg font-bold">Member Registrations &amp; Approvals</h1>
                  <p className="text-xs text-slate-300">
                    Review incoming registrations and manage approved members
                  </p>
                </div>
              </div>
            </div>

            {regFeedback && (
              <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 size={17} className="text-emerald-600" />
                <span>{regFeedback}</span>
              </div>
            )}

            {/* Sub-tabs */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setRegSubTab("pending")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer flex items-center gap-1.5 ${
                  regSubTab === "pending"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>Who Sent Registration ({pendingUsers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRegSubTab("completed")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer flex items-center gap-1.5 ${
                  regSubTab === "completed"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>Done / Approved ({completedUsers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRegSubTab("alerts")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer flex items-center gap-1.5 ${
                  regSubTab === "alerts"
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Bell size={13} />
                <span>Notification Log</span>
                {unreadAlertCount > 0 && (
                  <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                    {unreadAlertCount}
                  </span>
                )}
              </button>
            </div>

            {/* Sub-tab 1: Pending Registrations (Who Sent) */}
            {regSubTab === "pending" && (
              <div className="p-6">
                {pendingUsers.length === 0 ? (
                  <div className="text-center py-12 text-slate-500">
                    <CheckCircle size={40} className="text-emerald-500 mx-auto mb-3" />
                    <h3 className="font-bold text-slate-800 text-base">All Registrations Reviewed</h3>
                    <p className="text-xs mt-1">
                      There are currently no pending registration requests waiting for approval.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingUsers.map((user) => (
                      <div
                        key={user.id}
                        className="border border-slate-200 rounded-xl p-5 bg-white shadow-2xs space-y-3"
                      >
                        <div className="flex justify-between items-start flex-wrap gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                  user.appliedRole === "Executive Member"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                Applied: {user.appliedRole}
                              </span>
                              <span className="text-xs text-slate-400">
                                Sent {new Date(user.registeredAt).toLocaleDateString()}
                              </span>
                            </div>
                            <h3 className="text-base font-bold text-slate-900">{user.name}</h3>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {user.department} &bull; {user.batch}
                            </p>
                          </div>

                          <div className="text-xs text-slate-600 sm:text-right">
                            <div>{user.email}</div>
                            {user.phone && <div className="mt-0.5">{user.phone}</div>}
                          </div>
                        </div>

                        {(user.appliedWing || user.adminNotes) && (
                          <div className="text-xs text-slate-700 bg-slate-50 rounded-lg p-3 border border-slate-100">
                            {user.appliedWing && (
                              <div>
                                <strong>Wing / Interest:</strong> {user.appliedWing}
                              </div>
                            )}
                            {user.adminNotes && (
                              <div className="italic text-slate-600 mt-1">&ldquo;{user.adminNotes}&rdquo;</div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleReject(user)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                          >
                            <XCircle size={14} />
                            <span>Decline</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveGeneral(user)}
                            className="px-3.5 py-2 rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                          >
                            Accept as General Member
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveExecutive(user)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs cursor-pointer"
                          >
                            <Award size={14} className="text-amber-300" />
                            <span>Confirm as Executive Member</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sub-tab 2: Completed / Approved Members (Who Is Done) */}
            {regSubTab === "completed" && (
              <div className="p-6 space-y-3">
                {completedUsers.map((user) => (
                  <div
                    key={user.id}
                    className="border border-slate-200 rounded-xl p-4 bg-white flex items-center justify-between flex-wrap gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{user.name}</h3>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                            user.role === "admin"
                              ? "bg-rose-100 text-rose-800"
                              : user.role === "executive_member"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {user.role === "admin"
                            ? "Admin"
                            : user.role === "executive_member"
                            ? "Executive Member"
                            : "General Member"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {user.email} &bull; {user.department}
                      </p>
                    </div>

                    {user.role !== "admin" && (
                      <div className="flex items-center gap-2 flex-wrap">
                        {user.role === "executive_member" ? (
                          <button
                            type="button"
                            onClick={() => handleApproveGeneral(user)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Set as General Member
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApproveExecutive(user)}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                          >
                            Promote to Executive
                          </button>
                        )}

                        {confirmDeleteId === user.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteMember(user)}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(user.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                          >
                            <Trash2 size={13} />
                            <span>Delete Member</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Sub-tab 3: Registration Notification Alerts */}
            {regSubTab === "alerts" && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">
                    Incoming notifications when new registrations are submitted
                  </p>
                  {unreadAlertCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllAlertsRead}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      Mark All as Read
                    </button>
                  )}
                </div>

                {adminNotifications.length === 0 ? (
                  <p className="text-center py-8 text-sm text-slate-500">No registration alerts yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {adminNotifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-4 rounded-xl border flex items-start gap-3 ${
                          notif.read
                            ? "bg-white border-slate-200"
                            : "bg-emerald-50/60 border-emerald-200"
                        }`}
                      >
                        <div
                          className={`p-2 rounded-full shrink-0 ${
                            notif.read ? "bg-slate-100 text-slate-500" : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          <Bell size={15} />
                        </div>
                        <div className="flex-grow">
                          <div className="text-sm font-bold text-slate-900">
                            {notif.userName} &mdash; {notif.appliedRole}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">{notif.message}</div>
                          <div className="text-[11px] text-slate-400 mt-1">
                            {notif.department} &bull;{" "}
                            {new Date(notif.timestamp).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
