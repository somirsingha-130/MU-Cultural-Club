import React, { useState, useEffect } from "react";
import {
  Camera,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Mail,
  ShieldCheck,
  Award,
  BookOpen,
  CheckCircle2,
  X,
  Upload,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { ExecutiveMember, DEFAULT_EXECUTIVE_MEMBERS } from "../data/executiveData";

interface ExecutivePageProps {
  onNavigateHome: (sectionId?: string) => void;
  isAdmin?: boolean;
}

export default function ExecutivePage({ onNavigateHome, isAdmin = false }: ExecutivePageProps) {
  // Members state with localStorage persistence
  const [members, setMembers] = useState<ExecutiveMember[]>(() => {
    try {
      const saved = localStorage.getItem("mucc_executive_members");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn("Could not load stored members", e);
    }
    return DEFAULT_EXECUTIVE_MEMBERS;
  });

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("mucc_executive_members", JSON.stringify(members));
    } catch (e) {
      console.warn("Storage quota exceeded", e);
    }
  }, [members]);

  // Listen for admin confirmations of executive members in real time
  useEffect(() => {
    const handleExecutiveUpdated = () => {
      try {
        const saved = localStorage.getItem("mucc_executive_members");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMembers(parsed);
          }
        }
      } catch (err) {
        console.warn("Could not reload updated executive members", err);
      }
    };

    window.addEventListener("mucc_executive_members_updated", handleExecutiveUpdated);
    window.addEventListener("storage", handleExecutiveUpdated);
    return () => {
      window.removeEventListener("mucc_executive_members_updated", handleExecutiveUpdated);
      window.removeEventListener("storage", handleExecutiveUpdated);
    };
  }, []);

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<ExecutiveMember | null>(null);
  const [isConstitutionOpen, setIsConstitutionOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<ExecutiveMember | null>(null);
  const [contactSuccessMsg, setContactSuccessMsg] = useState<string | null>(null);

  // Form state for Add/Edit
  const [formData, setFormData] = useState<Partial<ExecutiveMember>>({
    name: "",
    role: "EVENT COORDINATOR",
    dept: "CSE",
    batch: "56TH BATCH",
    quote: "",
    photo: "",
    email: "",
    phone: "",
    linkedin: "",
  });

  // Form state for Leadership Application
  const [applyForm, setApplyForm] = useState({
    name: "",
    studentId: "",
    dept: "Computer Science & Engineering",
    wing: "Music & Performing Arts",
    reason: "",
    email: "",
  });
  const [applySubmitted, setApplySubmitted] = useState(false);

  // Open modal for Adding a new member (Admin only)
  const handleOpenAddModal = () => {
    if (!isAdmin) return;
    setEditingMember(null);
    setFormData({
      name: "",
      role: "EXECUTIVE MEMBER",
      dept: "CSE",
      batch: "56TH BATCH",
      quote: "Dedicated to enhancing the cultural tapestry of Metropolitan University through creative engagement.",
      photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
      email: "culturalclub@metrouni.edu.bd",
      phone: "+880 1712-345678",
      linkedin: "#",
    });
    setIsEditModalOpen(true);
  };

  // Open modal for Editing an existing member (Admin only)
  const handleOpenEditModal = (member: ExecutiveMember) => {
    if (!isAdmin) return;
    setEditingMember(member);
    setFormData({ ...member });
    setIsEditModalOpen(true);
  };

  // Handle Photo File Upload in Form
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Direct quick photo upload from card (Admin only)
  const handleQuickCardPhotoUpload = (
    memberId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const photoResult = reader.result as string;
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? { ...m, photo: photoResult } : m))
        );
      };
      reader.readAsDataURL(file);
    }
  };

  // Save Member (Add or Edit - Admin only)
  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (!formData.name?.trim() || !formData.role?.trim()) return;

    if (editingMember) {
      // Update
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMember.id ? ({ ...m, ...formData } as ExecutiveMember) : m
        )
      );
    } else {
      // Add
      const newMember: ExecutiveMember = {
        id: `ec-${Date.now()}`,
        name: formData.name || "Executive Member",
        role: (formData.role || "EXECUTIVE MEMBER").toUpperCase(),
        dept: (formData.dept || "CSE").toUpperCase(),
        batch: (formData.batch || "BATCH 56").toUpperCase(),
        quote: formData.quote || "Committed to cultural excellence at MU.",
        photo:
          formData.photo ||
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80",
        email: formData.email || "culturalclub@metrouni.edu.bd",
        phone: formData.phone || "+880 1234-567890",
        linkedin: formData.linkedin || "#",
      };
      setMembers((prev) => [...prev, newMember]);
    }

    setIsEditModalOpen(false);
  };

  // Delete Member (Admin only)
  const handleDeleteMember = (id: string, name: string) => {
    if (!isAdmin) return;
    if (window.confirm(`Are you sure you want to remove ${name} from the Executive Committee?`)) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
    }
  };

  // Reset to original default members (Admin only)
  const handleResetToDefault = () => {
    if (!isAdmin) return;
    if (window.confirm("Reset executive list to original default 10 members?")) {
      setMembers(DEFAULT_EXECUTIVE_MEMBERS);
      localStorage.removeItem("mucc_executive_members");
    }
  };

  // Trigger contact notification
  const handleContactClick = (member: ExecutiveMember) => {
    setContactSuccessMsg(`Official email for ${member.name}: ${member.email}`);
    setTimeout(() => setContactSuccessMsg(null), 4000);
  };

  return (
    <div className="executive-page">
      {/* Toast Notification */}
      {contactSuccessMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            background: "#07144e",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "10px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
            border: "1px solid #fbbf24",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <CheckCircle2 style={{ width: "18px", height: "18px", color: "#fbbf24" }} />
          <span>{contactSuccessMsg}</span>
        </div>
      )}

      {/* --- HERO SECTION --- */}
      <section
        className="executive-hero"
        style={{
          background:
            'linear-gradient(rgba(7, 20, 78, 0.85), rgba(6, 38, 82, 0.92)), url("/assets/aistudio/DSCF5832_ddacd7b7.jpg") center 25% / cover no-repeat',
          color: "white",
          padding: "7.5rem 2rem 6.5rem",
          position: "relative",
          borderStyle: "solid",
          height: "458px",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            textAlign: "left",
            width: "813px",
            maxWidth: "100%",
            marginLeft: "2px",
            marginRight: "200px",
            height: "380.92px",
            marginTop: "-80px",
          }}
        >
          {/* Eyebrow Pill */}
          <div
            style={{
              display: "inline-block",
              background: "rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(6px)",
              border: "1px solid rgba(251, 191, 36, 0.4)",
              color: "#fbbf24",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.15em",
              padding: "6px 16px",
              borderRadius: "20px",
              textTransform: "uppercase",
              marginBottom: "1.2rem",
            }}
          >
            GOVERNANCE &amp; LEADERSHIP
          </div>

          {/* Heading */}
          <h1
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "clamp(36px, 5.2vw, 64px)",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              margin: "0 0 0.8rem",
              textTransform: "capitalize",
            }}
          >
            Executive Committee
          </h1>

          {/* Year in Gold Cursive/Italic */}
          <div
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: "clamp(34px, 4.5vw, 54px)",
              fontWeight: 700,
              fontStyle: "italic",
              color: "#f8c81b",
              marginBottom: "1.5rem",
              textShadow: "0 2px 14px rgba(248, 200, 27, 0.3)",
            }}
          >
            2025–2026
          </div>

          {/* Description */}
          <p
            style={{
              fontSize: "clamp(14px, 1.3vw, 17px)",
              lineHeight: 1.7,
              color: "rgba(255, 255, 255, 0.9)",
              maxWidth: "760px",
              margin: "0 0 2.4rem",
              fontWeight: 400,
              textAlign: "left",
            }}
          >
            The MU Cultural Club is guided by a team of dedicated student leaders committed to
            preserving cultural heritage and fostering artistic innovation across the Metropolitan
            University campus.
          </p>

          {/* Action Buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              alignItems: "center",
              gap: "1.2rem",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(true)}
              style={{
                background: "#f8c81b",
                color: "#0c1830",
                fontWeight: 700,
                fontSize: "13px",
                padding: "12px 28px",
                borderRadius: "30px",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 6px 18px rgba(248, 200, 27, 0.35)",
                transition: "all 0.2s",
              }}
            >
              Join the Committee
            </button>
            <button
              type="button"
              onClick={() => setIsConstitutionOpen(true)}
              style={{
                background: "rgba(255, 255, 255, 0.08)",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "13px",
                padding: "12px 28px",
                borderRadius: "30px",
                border: "1px solid rgba(255, 255, 255, 0.35)",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              View Constitution
            </button>
          </div>
        </div>
      </section>

      {/* --- MAIN COMMITTEE CONTENT --- */}
      <div style={{ maxWidth: "1240px", margin: "0 auto", padding: "4.5rem 1.5rem" }}>
        {/* Section Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: "1.5rem",
            marginBottom: "3rem",
            borderBottom: "1px solid #e2e8f0",
            paddingBottom: "1.5rem",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                color: "#2563eb",
                fontWeight: 700,
                fontSize: "14px",
                marginBottom: "6px",
              }}
            >
              <Award style={{ width: "18px", height: "18px" }} />
              <span style={{ textTransform: "uppercase", letterSpacing: "1px" }}>
                Leadership Council
              </span>
            </div>
            <h2
              style={{
                fontSize: "clamp(26px, 3vw, 36px)",
                fontWeight: 800,
                color: "#0c1830",
                margin: "0 0 8px",
              }}
            >
              The Executive Committee
            </h2>
            <p style={{ color: "#64748b", fontSize: "14px", margin: 0, maxWidth: "680px" }}>
              Meet the {members.length} leaders driving the vision, culture, and operational
              success of the MU Cultural Club for the 2025–2026 academic year.
            </p>
          </div>

          {/* Action Toolbar to Add Members or Reset (Admin Only) */}
          {isAdmin && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                type="button"
                onClick={handleOpenAddModal}
                style={{
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "24px",
                  padding: "10px 18px",
                  fontSize: "13px",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(37, 99, 235, 0.25)",
                }}
              >
                <Plus style={{ width: "16px", height: "16px" }} />
                <span>Add Executive Member</span>
              </button>
              <button
                type="button"
                onClick={handleResetToDefault}
                title="Reset list to default members"
                style={{
                  background: "#f1f5f9",
                  color: "#475569",
                  border: "1px solid #cbd5e1",
                  borderRadius: "24px",
                  padding: "10px 14px",
                  fontSize: "12px",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: "pointer",
                }}
              >
                <RefreshCw style={{ width: "14px", height: "14px" }} />
                <span>Reset</span>
              </button>
            </div>
          )}
        </div>

        {/* 4-COLUMN CARDS GRID (Exact match to uploaded mockup) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "28px",
            marginBottom: "5rem",
          }}
        >
          {members.map((member) => (
            <article
              key={member.id}
              style={{
                background: "#ffffff",
                borderRadius: "14px",
                overflow: "hidden",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 16px rgba(12, 24, 48, 0.05)",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.2s, box-shadow 0.2s",
                position: "relative",
              }}
            >
              {/* Card Photo Container */}
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "260px",
                  background: "#1e293b",
                  overflow: "hidden",
                }}
              >
                <img
                  src={member.photo}
                  alt={member.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 20%",
                    display: "block",
                  }}
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=80";
                  }}
                />

                {/* Card Quick Action Overlay (Admin Only) */}
                {isAdmin && (
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      display: "flex",
                      gap: "6px",
                      zIndex: 2,
                    }}
                  >
                    {/* Quick Photo Upload Trigger */}
                    <label
                      title="Change Photo"
                      style={{
                        background: "rgba(12, 24, 48, 0.75)",
                        backdropFilter: "blur(4px)",
                        color: "#ffffff",
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                      }}
                    >
                      <Camera style={{ width: "14px", height: "14px", color: "#fbbf24" }} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleQuickCardPhotoUpload(member.id, e)}
                        style={{ display: "none" }}
                      />
                    </label>

                    {/* Edit Info Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(member)}
                      title="Edit Information"
                      style={{
                        background: "rgba(12, 24, 48, 0.75)",
                        backdropFilter: "blur(4px)",
                        color: "#ffffff",
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                      }}
                    >
                      <Edit2 style={{ width: "13px", height: "13px" }} />
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => handleDeleteMember(member.id, member.name)}
                      title="Remove Member"
                      style={{
                        background: "rgba(220, 38, 38, 0.8)",
                        backdropFilter: "blur(4px)",
                        color: "#ffffff",
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                      }}
                    >
                      <Trash2 style={{ width: "13px", height: "13px" }} />
                    </button>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div
                style={{
                  padding: "1.4rem",
                  display: "flex",
                  flexDirection: "column",
                  flexGrow: 1,
                }}
              >
                {/* Role Badge Pill */}
                <div style={{ marginBottom: "0.8rem" }}>
                  <span
                    style={{
                      display: "inline-block",
                      background: "#eff6ff",
                      color: "#2563eb",
                      border: "1px solid #bfdbfe",
                      fontSize: "10px",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      padding: "4px 10px",
                      borderRadius: "14px",
                    }}
                  >
                    {member.role}
                  </span>
                </div>

                {/* Member Name */}
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: 700,
                    color: "#0c1830",
                    margin: "0 0 4px",
                  }}
                >
                  {member.name}
                </h3>

                {/* Department and Batch */}
                <div
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    marginBottom: "12px",
                  }}
                >
                  {member.dept} {member.batch ? `• ${member.batch}` : ""}
                </div>

                {/* Quote */}
                <p
                  style={{
                    fontSize: "12px",
                    color: "#475569",
                    lineHeight: 1.6,
                    fontStyle: "italic",
                    margin: "0 0 1.2rem",
                    flexGrow: 1,
                  }}
                >
                  &ldquo;{member.quote}&rdquo;
                </p>

                {/* Card Action Links */}
                <div
                  style={{
                    borderTop: "1px solid #f1f5f9",
                    paddingTop: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleContactClick(member)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#64748b",
                      cursor: "pointer",
                      padding: 0,
                      textTransform: "uppercase",
                      transition: "color 0.2s",
                    }}
                  >
                    OFFICIAL CONTACT
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedProfile(member)}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#2563eb",
                      cursor: "pointer",
                      padding: 0,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      textTransform: "uppercase",
                    }}
                  >
                    PROFILE <ExternalLink style={{ width: "11px", height: "11px" }} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* --- INSTITUTIONAL GOVERNANCE & COMMITTEE IMPACT --- */}
        <div
          style={{
            background: "#f8fafc",
            borderRadius: "20px",
            border: "1px solid #e2e8f0",
            padding: "3.5rem 3rem",
            marginBottom: "5rem",
            display: "grid",
            gridTemplateColumns: "1.3fr 1fr",
            gap: "3.5rem",
            alignItems: "center",
          }}
        >
          {/* Left Column: Governance Info */}
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "#eff6ff",
                color: "#2563eb",
                border: "1px solid #bfdbfe",
                padding: "4px 12px",
                borderRadius: "20px",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: "1rem",
              }}
            >
              <ShieldCheck style={{ width: "14px", height: "14px" }} />
              ADVISORY BOARD
            </div>

            <h2
              style={{
                fontSize: "clamp(24px, 2.5vw, 32px)",
                fontWeight: 800,
                color: "#0c1830",
                margin: "0 0 1rem",
              }}
            >
              Institutional Governance
            </h2>

            <p
              style={{
                fontSize: "14px",
                color: "#475569",
                lineHeight: 1.7,
                marginBottom: "2rem",
              }}
            >
              Our Executive Committee operates with transparency and accountability, supervised by
              the Student Affairs Division to ensure our cultural activities align with Metropolitan
              University&apos;s academic excellence.
            </p>

            {/* Advisory Cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              <div
                style={{
                  background: "#ffffff",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: "#2563eb",
                    textTransform: "uppercase",
                    marginBottom: "4px",
                  }}
                >
                  CHIEF PATRON
                </div>
                <div style={{ fontSize: "15px", fontWeight: 700, color: "#0c1830" }}>
                  Prof. Dr. Mahfuzur Rahman
                </div>
                <div style={{ fontSize: "11px", color: "#64748b" }}>Vice Chancellor, MU</div>
              </div>

              <div
                style={{
                  background: "#ffffff",
                  padding: "16px 20px",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: "#2563eb",
                    textTransform: "uppercase",
                    marginBottom: "4px",
                  }}
                >
                  FACULTY ADVISOR
                </div>
                <div style={{ fontSize: "15px", fontWeight: 700, color: "#0c1830" }}>
                  Ms. Syeda Sultana
                </div>
                <div style={{ fontSize: "11px", color: "#64748b" }}>
                  Assistant Professor, English
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Committee Impact Card */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "2.5rem",
              boxShadow: "0 10px 30px rgba(12, 24, 48, 0.08)",
              border: "1px solid #e2e8f0",
              borderTop: "5px solid #2563eb",
            }}
          >
            <h3 style={{ fontSize: "19px", fontWeight: 800, color: "#0c1830", margin: "0 0 4px" }}>
              Committee Impact
            </h3>
            <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "1.5rem" }}>
              Academic Session 2025–26
            </div>

            {/* Stat Counters */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                marginBottom: "1.5rem",
              }}
            >
              <div
                style={{
                  background: "#f8fafc",
                  padding: "16px",
                  borderRadius: "10px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "28px", fontWeight: 800, color: "#2563eb" }}>100+</div>
                <div style={{ fontSize: "10px", fontWeight: 700, color: "#64748b", letterSpacing: "1px" }}>
                  EC LEADS
                </div>
              </div>

              <div
                style={{
                  background: "#f8fafc",
                  padding: "16px",
                  borderRadius: "10px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "28px", fontWeight: 800, color: "#2563eb" }}>45+</div>
                <div style={{ fontSize: "10px", fontWeight: 700, color: "#64748b", letterSpacing: "1px" }}>
                  VOLUNTEERS
                </div>
              </div>
            </div>

            {/* Progress Details */}
            <div style={{ fontSize: "12px", color: "#475569", marginBottom: "1.5rem" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                  paddingBottom: "8px",
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <span>Constitutional Adherence</span>
                <strong style={{ color: "#0c1830" }}>100%</strong>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>Dept. Representation</span>
                <strong style={{ color: "#0c1830" }}>08 Wings</strong>
              </div>
            </div>

            {/* Read Constitution Button */}
            <button
              type="button"
              onClick={() => setIsConstitutionOpen(true)}
              style={{
                width: "100%",
                background: "#2563eb",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "12px",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                cursor: "pointer",
                transition: "background 0.2s",
              }}
            >
              READ CONSTITUTION &rarr;
            </button>
          </div>
        </div>

        {/* --- READY TO LEAD BANNER (CTA) --- */}
        <div
          style={{
            background: "linear-gradient(135deg, #07144e 0%, #062652 100%)",
            borderRadius: "24px",
            padding: "4.5rem 2.5rem",
            color: "#ffffff",
            textAlign: "center",
            boxShadow: "0 20px 45px rgba(7, 20, 78, 0.35)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Golden Badge */}
          <div
            style={{
              display: "inline-block",
              background: "#f8c81b",
              color: "#0c1830",
              fontSize: "11px",
              fontWeight: 800,
              letterSpacing: "0.15em",
              padding: "6px 16px",
              borderRadius: "20px",
              textTransform: "uppercase",
              marginBottom: "1.2rem",
            }}
          >
            JOIN THE LEGACY
          </div>

          <h2
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: "clamp(26px, 3.5vw, 42px)",
              fontWeight: 800,
              margin: "0 auto 1rem",
              maxWidth: "750px",
              lineHeight: 1.2,
            }}
          >
            Ready to lead the cultural revolution?
          </h2>

          <p
            style={{
              fontSize: "15px",
              color: "rgba(255, 255, 255, 0.85)",
              maxWidth: "680px",
              margin: "0 auto 2.5rem",
              lineHeight: 1.7,
            }}
          >
            We are always looking for passionate individuals to join our departmental
            sub-committees. Expand your horizons, build your network, and shape the future of MU arts.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "1.2rem",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(true)}
              style={{
                background: "#ffffff",
                color: "#0c1830",
                fontWeight: 700,
                fontSize: "13px",
                letterSpacing: "0.05em",
                padding: "13px 28px",
                borderRadius: "30px",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
              }}
            >
              APPLY FOR LEADERSHIP
            </button>

            <button
              type="button"
              onClick={() => {
                if (members.length > 0) {
                  setSelectedProfile(members[0]);
                }
              }}
              style={{
                background: "transparent",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "13px",
                letterSpacing: "0.05em",
                padding: "13px 28px",
                borderRadius: "30px",
                border: "1px solid rgba(255, 255, 255, 0.5)",
                cursor: "pointer",
              }}
            >
              TALK TO AN EC MEMBER
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ADD / EDIT EXECUTIVE MEMBER */}
      {/* ======================================================== */}
      {isAdmin && isEditModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(12, 24, 48, 0.75)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: "20px",
          }}
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "min(560px, 95%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "2rem",
              position: "relative",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <X style={{ width: "16px", height: "16px" }} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1.2rem" }}>
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#eff6ff",
                  color: "#2563eb",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Sparkles style={{ width: "18px", height: "18px" }} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "19px", fontWeight: 800, color: "#0c1830" }}>
                  {editingMember ? "Edit Executive Member" : "Add New Executive Member"}
                </h3>
                <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                  Customize the leader&apos;s name, photo, portfolio, and department.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveMember} style={{ display: "grid", gap: "14px" }}>
              {/* Photo Preview and Upload */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  background: "#f8fafc",
                  padding: "14px",
                  borderRadius: "10px",
                  border: "1px dashed #cbd5e1",
                }}
              >
                <img
                  src={
                    formData.photo ||
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
                  }
                  alt="Preview"
                  style={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "2px solid #2563eb",
                  }}
                />
                <div>
                  <label
                    style={{
                      background: "#2563eb",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 600,
                      padding: "6px 14px",
                      borderRadius: "20px",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Upload style={{ width: "13px", height: "13px" }} />
                    <span>Upload Photo from Computer</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileChange}
                      style={{ display: "none" }}
                    />
                  </label>
                  <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
                    Select JPG or PNG (e.g. member portrait).
                  </div>
                </div>
              </div>

              {/* Or enter Image URL */}
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  PHOTO URL (OR USE FILE UPLOAD ABOVE)
                </label>
                <input
                  type="text"
                  value={formData.photo || ""}
                  onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                  placeholder="https://..."
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              {/* Full Name */}
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rina Paul"
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              {/* Role & Badge */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    ROLE / DESIGNATION *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.role || ""}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. PRESIDENT"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    BATCH
                  </label>
                  <input
                    type="text"
                    value={formData.batch || ""}
                    onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                    placeholder="e.g. 56TH BATCH"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                    }}
                  />
                </div>
              </div>

              {/* Department */}
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  DEPARTMENT
                </label>
                <input
                  type="text"
                  value={formData.dept || ""}
                  onChange={(e) => setFormData({ ...formData, dept: e.target.value })}
                  placeholder="e.g. DEPARTMENT OF SWE"
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              {/* Quote / Mission Statement */}
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  QUOTE / MISSION STATEMENT
                </label>
                <textarea
                  rows={3}
                  value={formData.quote || ""}
                  onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                  placeholder="Visionary statement regarding cultural growth..."
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              {/* Email & Phone */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    OFFICIAL EMAIL
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@metrouni.edu.bd"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    PHONE / EXTENSION
                  </label>
                  <input
                    type="text"
                    value={formData.phone || ""}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+880 1..."
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                    }}
                  />
                </div>
              </div>

              {/* Form Buttons */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  style={{
                    background: "#f1f5f9",
                    color: "#475569",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 18px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    background: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 22px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: CONSTITUTION VIEWER */}
      {/* ======================================================== */}
      {isConstitutionOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(12, 24, 48, 0.75)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: "20px",
          }}
          onClick={() => setIsConstitutionOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "min(680px, 95%)",
              maxHeight: "85vh",
              overflowY: "auto",
              padding: "2.5rem",
              position: "relative",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsConstitutionOpen(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <X style={{ width: "16px", height: "16px" }} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
              <BookOpen style={{ width: "24px", height: "24px", color: "#2563eb" }} />
              <div>
                <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#0c1830" }}>
                  Constitution of MU Cultural Club
                </h3>
                <div style={{ fontSize: "12px", color: "#64748b" }}>
                  Ratified by the Student Affairs Division &bull; Session 2025–26
                </div>
              </div>
            </div>

            <div
              style={{
                fontSize: "13px",
                color: "#334155",
                lineHeight: 1.8,
                borderTop: "1px solid #e2e8f0",
                paddingTop: "1.2rem",
              }}
            >
              <h4 style={{ color: "#0c1830", margin: "14px 0 6px" }}>Article I: Name and Purpose</h4>
              <p>
                The official organization is known as the Metropolitan University Cultural Club
                (MUCC). The purpose is to discover, nurture, and present student talents across
                musical, theatrical, dance, and literary disciplines while honoring Bengal&apos;s rich
                cultural heritage.
              </p>

              <h4 style={{ color: "#0c1830", margin: "14px 0 6px" }}>
                Article II: Governance &amp; Executive Council
              </h4>
              <p>
                The executive leadership consists of elected/appointed student leads overseen by
                Faculty Advisors. Terms are active for one academic year (2025–2026).
              </p>

              <h4 style={{ color: "#0c1830", margin: "14px 0 6px" }}>
                Article III: Operational Wings
              </h4>
              <p>
                The club manages 8 distinct operational wings: Vocal Music, Instrumental, Classical
                &amp; Contemporary Dance, Drama &amp; Theatre, Literary Arts, Public Relations, Event
                Logistics, and Technical/Sound Production.
              </p>

              <h4 style={{ color: "#0c1830", margin: "14px 0 6px" }}>
                Article IV: Financial Transparency
              </h4>
              <p>
                All sponsorships and event allocations are audited in collaboration with the
                University Controller Office.
              </p>
            </div>

            <div style={{ textAlign: "right", marginTop: "20px" }}>
              <button
                type="button"
                onClick={() => setIsConstitutionOpen(false)}
                style={{
                  background: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 22px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Close Constitution
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: LEADERSHIP APPLICATION */}
      {/* ======================================================== */}
      {isApplyModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(12, 24, 48, 0.75)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: "20px",
          }}
          onClick={() => setIsApplyModalOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "min(520px, 95%)",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "2rem",
              position: "relative",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(false)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <X style={{ width: "16px", height: "16px" }} />
            </button>

            {applySubmitted ? (
              <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                <CheckCircle2
                  style={{ width: "54px", height: "54px", color: "#16a34a", margin: "0 auto 1rem" }}
                />
                <h3 style={{ fontSize: "22px", fontWeight: 800, color: "#0c1830", margin: "0 0 8px" }}>
                  Application Submitted!
                </h3>
                <p style={{ fontSize: "14px", color: "#64748b", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
                  Thank you, <strong>{applyForm.name}</strong>. The Executive Committee will review
                  your application for the <strong>{applyForm.wing}</strong> wing and contact you
                  shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsApplyModalOpen(false);
                    setApplySubmitted(false);
                  }}
                  style={{
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 24px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <h3 style={{ margin: "0 0 4px", fontSize: "20px", fontWeight: 800, color: "#0c1830" }}>
                  Apply for Executive Leadership
                </h3>
                <p style={{ margin: "0 0 1.4rem", fontSize: "13px", color: "#64748b" }}>
                  Join our executive sub-committees for Session 2025–2026.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!applyForm.name || !applyForm.studentId) return;
                    setApplySubmitted(true);
                  }}
                  style={{ display: "grid", gap: "12px" }}
                >
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                      STUDENT NAME *
                    </label>
                    <input
                      type="text"
                      required
                      value={applyForm.name}
                      onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                      placeholder="Your Full Name"
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div>
                      <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                        STUDENT ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={applyForm.studentId}
                        onChange={(e) => setApplyForm({ ...applyForm, studentId: e.target.value })}
                        placeholder="e.g. 211-115-001"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          fontSize: "13px",
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                        EMAIL ADDRESS
                      </label>
                      <input
                        type="email"
                        value={applyForm.email}
                        onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                        placeholder="student@metrouni.edu.bd"
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          border: "1px solid #cbd5e1",
                          fontSize: "13px",
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                      DESIRED WING / ROLE
                    </label>
                    <select
                      value={applyForm.wing}
                      onChange={(e) => setApplyForm({ ...applyForm, wing: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        background: "#ffffff",
                      }}
                    >
                      <option value="Music & Performing Arts">Music &amp; Performing Arts</option>
                      <option value="Drama & Theatre">Drama &amp; Theatre</option>
                      <option value="Event Coordination & Logistics">Event Coordination &amp; Logistics</option>
                      <option value="Media, Photography & Public Relations">Media, Photography &amp; Public Relations</option>
                      <option value="Technical & Stage Production">Technical &amp; Stage Production</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                      WHY DO YOU WANT TO JOIN?
                    </label>
                    <textarea
                      rows={3}
                      value={applyForm.reason}
                      onChange={(e) => setApplyForm({ ...applyForm, reason: e.target.value })}
                      placeholder="Tell us about your background or artistic interests..."
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    style={{
                      background: "#2563eb",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "8px",
                      padding: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      marginTop: "8px",
                    }}
                  >
                    Submit Leadership Application
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: MEMBER PROFILE VIEWER */}
      {/* ======================================================== */}
      {selectedProfile && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(12, 24, 48, 0.75)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: "20px",
          }}
          onClick={() => setSelectedProfile(null)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "min(500px, 95%)",
              padding: "2rem",
              position: "relative",
              boxShadow: "0 25px 60px rgba(0,0,0,0.3)",
              textAlign: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProfile(null)}
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <X style={{ width: "16px", height: "16px" }} />
            </button>

            <img
              src={selectedProfile.photo}
              alt={selectedProfile.name}
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                objectFit: "cover",
                margin: "0 auto 1rem",
                border: "4px solid #2563eb",
                boxShadow: "0 8px 20px rgba(37, 99, 235, 0.2)",
              }}
            />

            <span
              style={{
                display: "inline-block",
                background: "#eff6ff",
                color: "#2563eb",
                border: "1px solid #bfdbfe",
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                padding: "4px 12px",
                borderRadius: "20px",
                textTransform: "uppercase",
                marginBottom: "8px",
              }}
            >
              {selectedProfile.role}
            </span>

            <h3 style={{ fontSize: "22px", fontWeight: 800, color: "#0c1830", margin: "0 0 4px" }}>
              {selectedProfile.name}
            </h3>

            <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 600, marginBottom: "1.2rem" }}>
              {selectedProfile.dept} &bull; {selectedProfile.batch}
            </div>

            <p
              style={{
                fontSize: "13px",
                color: "#475569",
                lineHeight: 1.7,
                fontStyle: "italic",
                marginBottom: "1.5rem",
              }}
            >
              &ldquo;{selectedProfile.quote}&rdquo;
            </p>

            <div
              style={{
                background: "#f8fafc",
                borderRadius: "10px",
                padding: "12px",
                fontSize: "12px",
                color: "#1e293b",
                marginBottom: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <div>
                <strong>Official Email:</strong> {selectedProfile.email}
              </div>
              {selectedProfile.phone && (
                <div>
                  <strong>Phone:</strong> {selectedProfile.phone}
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProfile(null);
                    handleOpenEditModal(selectedProfile);
                  }}
                  style={{
                    background: "#f1f5f9",
                    color: "#0c1830",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    padding: "8px 18px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Edit Info
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  handleContactClick(selectedProfile);
                  setSelectedProfile(null);
                }}
                style={{
                  background: "#2563eb",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 18px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Contact Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
