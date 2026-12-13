import React, { useState } from "react";
import {
  X,
  Megaphone,
  Bell,
  Sparkles,
  Save,
  RotateCcw,
  CheckCircle2,
  Sliders,
  Eye,
} from "lucide-react";
import {
  NoticeConfig,
  getNoticeConfig,
  saveNoticeConfig,
  resetNoticeConfig,
} from "../services/noticeService";
import { UserAccount } from "../types/auth";

interface NoticeSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
}

export default function NoticeSettingsModal({
  isOpen,
  onClose,
  currentUser,
}: NoticeSettingsModalProps) {
  const [config, setConfig] = useState<NoticeConfig>(() => getNoticeConfig());
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const author = currentUser
      ? `${currentUser.name} (${currentUser.role === "admin" ? "Admin" : "Executive"})`
      : "Executive Member";
    saveNoticeConfig(config, author);
    setSuccessMessage("Notice Bar configuration updated and published successfully!");
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 1200);
  };

  const handleReset = () => {
    if (window.confirm("Reset Notice Bar and Alert Banner back to original default announcements?")) {
      const reset = resetNoticeConfig();
      setConfig(reset);
      setSuccessMessage("Reset to default announcements.");
      setTimeout(() => setSuccessMessage(null), 1500);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2500,
        backgroundColor: "rgba(10, 15, 30, 0.78)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "680px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
          border: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
            color: "#ffffff",
            borderTopLeftRadius: "20px",
            borderTopRightRadius: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "12px",
                background: "rgba(255, 255, 255, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.2rem",
              }}
            >
              📢
            </div>
            <div>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0, color: "#ffffff" }}>
                Notice Bar Control & Broadcast
              </h2>
              <p style={{ fontSize: "0.8rem", color: "#c7d2fe", margin: "2px 0 0 0" }}>
                Manage top marquee ticker & dismissible alert banner announcements
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.12)",
              border: "none",
              color: "#ffffff",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div
            style={{
              padding: "12px 24px",
              background: "#ecfdf5",
              color: "#065f46",
              borderBottom: "1px solid #a7f3d0",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "0.88rem",
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={18} color="#059669" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSave} style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
          
          {/* ================= SECTION 1: MARQUEE TICKER ================= */}
          <div
            style={{
              border: "1px solid #e0e7ff",
              borderRadius: "14px",
              padding: "18px",
              background: "#faf5ff",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Megaphone size={18} color="#7c3aed" />
                <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#4c1d95" }}>
                  Option 1: Animated Notice Marquee (Top Strip)
                </span>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, color: "#374151" }}>
                <input
                  type="checkbox"
                  checked={config.marqueeEnabled}
                  onChange={(e) => setConfig({ ...config, marqueeEnabled: e.target.checked })}
                  style={{ width: "16px", height: "16px", accentColor: "#7c3aed" }}
                />
                <span>Enable Marquee</span>
              </label>
            </div>

            {config.marqueeEnabled && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#4b5563", marginBottom: "4px" }}>
                      Badge Text / Tag
                    </label>
                    <input
                      type="text"
                      value={config.marqueeBadge}
                      onChange={(e) => setConfig({ ...config, marqueeBadge: e.target.value })}
                      placeholder="📢 NOTICE"
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #d1d5db",
                        fontSize: "0.85rem",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#4b5563", marginBottom: "4px" }}>
                      Scroll Speed
                    </label>
                    <select
                      value={config.marqueeSpeedSeconds}
                      onChange={(e) => setConfig({ ...config, marqueeSpeedSeconds: Number(e.target.value) })}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #d1d5db",
                        fontSize: "0.85rem",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <option value={18}>Fast (18 seconds)</option>
                      <option value={28}>Normal (28 seconds)</option>
                      <option value={40}>Relaxed (40 seconds)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#4b5563", marginBottom: "4px" }}>
                    Announcement Message
                  </label>
                  <textarea
                    rows={3}
                    value={config.marqueeText}
                    onChange={(e) => setConfig({ ...config, marqueeText: e.target.value })}
                    placeholder="Enter marquee announcement message..."
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      border: "1px solid #d1d5db",
                      fontSize: "0.88rem",
                      resize: "vertical",
                      fontFamily: "inherit",
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ================= SECTION 2: ALERT BANNER ================= */}
          <div
            style={{
              border: "1px solid #fef3c7",
              borderRadius: "14px",
              padding: "18px",
              background: "#fffbeb",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Bell size={18} color="#d97706" />
                <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "#92400e" }}>
                  Option 2: Dismissible Alert Banner
                </span>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, color: "#374151" }}>
                <input
                  type="checkbox"
                  checked={config.alertBannerEnabled}
                  onChange={(e) => setConfig({ ...config, alertBannerEnabled: e.target.checked })}
                  style={{ width: "16px", height: "16px", accentColor: "#d97706" }}
                />
                <span>Enable Alert Banner</span>
              </label>
            </div>

            {config.alertBannerEnabled && (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#78350f", marginBottom: "4px" }}>
                      Icon
                    </label>
                    <input
                      type="text"
                      value={config.alertBannerIcon}
                      onChange={(e) => setConfig({ ...config, alertBannerIcon: e.target.value })}
                      placeholder="✨"
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #fcd34d",
                        fontSize: "0.95rem",
                        textAlign: "center",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#78350f", marginBottom: "4px" }}>
                      Alert Headline / Category
                    </label>
                    <input
                      type="text"
                      value={config.alertBannerTitle}
                      onChange={(e) => setConfig({ ...config, alertBannerTitle: e.target.value })}
                      placeholder="Cultural Club Lineup Update:"
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #fcd34d",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#78350f", marginBottom: "4px" }}>
                    Alert Detail Message
                  </label>
                  <textarea
                    rows={2}
                    value={config.alertBannerMessage}
                    onChange={(e) => setConfig({ ...config, alertBannerMessage: e.target.value })}
                    placeholder="Enter alert message..."
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #fcd34d",
                      fontSize: "0.85rem",
                      resize: "vertical",
                      fontFamily: "inherit",
                    }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#78350f", marginBottom: "4px" }}>
                      Action Link Label
                    </label>
                    <input
                      type="text"
                      value={config.alertBannerLinkText}
                      onChange={(e) => setConfig({ ...config, alertBannerLinkText: e.target.value })}
                      placeholder="View Details"
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #fcd34d",
                        fontSize: "0.85rem",
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "#78350f", marginBottom: "4px" }}>
                      Target Destination
                    </label>
                    <select
                      value={config.alertBannerLinkTarget}
                      onChange={(e) => setConfig({ ...config, alertBannerLinkTarget: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #fcd34d",
                        fontSize: "0.85rem",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <option value="#portal">Management Portal (#portal)</option>
                      <option value="#activities">Club Activities (#activities)</option>
                      <option value="#committee">Executive Committee (#committee)</option>
                      <option value="#gallery">Photo Gallery (#gallery)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ================= LIVE PREVIEW BOX ================= */}
          <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "12px", border: "1px dashed #cbd5e1" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", marginBottom: "8px" }}>
              <Eye size={14} />
              <span>LIVE PREVIEW</span>
            </div>

            {config.marqueeEnabled && (
              <div
                style={{
                  background: "linear-gradient(to right, #4f46e5, #9333ea, #db2777)",
                  color: "#ffffff",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  marginBottom: "8px",
                }}
              >
                <span style={{ background: "rgba(30, 27, 75, 0.4)", padding: "2px 6px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: 700 }}>
                  {config.marqueeBadge}
                </span>
                <span style={{ textOverflow: "ellipsis", overflow: "hidden" }}>
                  {config.marqueeText}
                </span>
              </div>
            )}

            {config.alertBannerEnabled && (
              <div
                style={{
                  background: "#fffbeb",
                  border: "1px solid #fde68a",
                  color: "#78350f",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  fontSize: "0.8rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <span style={{ marginRight: "6px" }}>{config.alertBannerIcon}</span>
                  <span style={{ fontWeight: 700, marginRight: "4px" }}>{config.alertBannerTitle}</span>
                  <span>{config.alertBannerMessage}</span>
                  <span style={{ marginLeft: "8px", textDecoration: "underline", fontWeight: 700, color: "#b45309" }}>
                    {config.alertBannerLinkText}
                  </span>
                </div>
                <span style={{ opacity: 0.6, fontWeight: 700 }}>&times;</span>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingTop: "12px",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <button
              type="button"
              onClick={handleReset}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "transparent",
                border: "1px solid #cbd5e1",
                padding: "9px 16px",
                borderRadius: "10px",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#64748b",
                cursor: "pointer",
              }}
            >
              <RotateCcw size={15} />
              <span>Reset Defaults</span>
            </button>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  padding: "9px 18px",
                  borderRadius: "10px",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#475569",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
                  border: "none",
                  padding: "9px 22px",
                  borderRadius: "10px",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  color: "#ffffff",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(79, 70, 229, 0.3)",
                }}
              >
                <Save size={16} />
                <span>Save & Broadcast</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
