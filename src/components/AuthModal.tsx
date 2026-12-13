import React, { useState, useEffect } from "react";
import {
  X,
  Lock,
  Mail,
  Key,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  User,
} from "lucide-react";
import { UserAccount } from "../types/auth";
import {
  loginUser,
  loginAsDemoAdmin,
  loginAsDemoUser,
  registerUser,
  DEFAULT_ADMIN,
  DEFAULT_DEMO_USER,
} from "../services/authService";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: UserAccount) => void;
  initialMode?: "login" | "register";
  noticeMessage?: string | null;
}

export default function AuthModal({
  isOpen,
  onClose,
  onSuccess,
  initialMode = "login",
  noticeMessage,
}: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registrationSuccessData, setRegistrationSuccessData] = useState<UserAccount | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    password: "",
    studentId: "",
    department: "Dept. of Computer Science & Engineering (CSE)",
    batch: "56th Batch",
    phone: "",
    appliedRole: "Executive Member" as "Executive Member" | "General Member",
    appliedWing: "Music (Vocal & Instruments)",
    statement: "",
  });

  // Reset transient states when modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMsg(null);
      setRegistrationSuccessData(null);
      setLoginPassword("");
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  // Direct Email & Password Sign In
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const res = loginUser(loginEmail, loginPassword);
    if (!res.success || !res.user) {
      setErrorMsg(res.error || "Login failed");
      return;
    }

    onSuccess(res.user);
    onClose();
  };

  // Demo Admin one-click login
  const handleDemoAdminLogin = () => {
    setErrorMsg(null);
    const admin = loginAsDemoAdmin();
    onSuccess(admin);
    onClose();
  };

  // Demo User one-click login
  const handleDemoUserLogin = () => {
    setErrorMsg(null);
    const demoUser = loginAsDemoUser();
    onSuccess(demoUser);
    onClose();
  };

  // Direct Registration (no mail verification required)
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!regForm.name.trim() || !regForm.email.trim() || !regForm.password.trim() || !regForm.studentId.trim()) {
      setErrorMsg("Please fill in all required fields including your email and password.");
      return;
    }

    if (regForm.email.trim().toLowerCase() === DEFAULT_ADMIN.email.toLowerCase()) {
      setErrorMsg("Please register using your own personal or university email address.");
      return;
    }

    const res = registerUser({
      name: regForm.name,
      email: regForm.email,
      password: regForm.password,
      studentId: regForm.studentId,
      department: regForm.department,
      batch: regForm.batch,
      phone: regForm.phone,
      appliedRole: regForm.appliedRole,
      appliedWing: regForm.appliedWing,
      statement: regForm.statement,
    });

    if (res.success && res.user) {
      setRegistrationSuccessData(res.user);
    } else {
      setErrorMsg(res.error || "Registration failed");
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9500,
        background: "rgba(7, 20, 78, 0.78)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        overflowY: "auto",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "20px",
          width: "min(520px, 96%)",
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
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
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
            color: "#64748b",
            zIndex: 10,
          }}
          aria-label="Close sign in dialog"
        >
          <X style={{ width: "16px", height: "16px" }} />
        </button>

        {/* Protection / Alert notice */}
        {noticeMessage && (
          <div
            style={{
              background: "#eff6ff",
              borderBottom: "1px solid #bfdbfe",
              padding: "12px 18px",
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              fontSize: "12px",
              color: "#1e40af",
            }}
          >
            <ShieldCheck style={{ width: "18px", height: "18px", color: "#2563eb", flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong>Portal Access Notice:</strong>
              <div>{noticeMessage}</div>
            </div>
          </div>
        )}

        {/* Modal Header */}
        <div style={{ padding: "24px 28px 16px", textAlign: "center" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              background: "#eff6ff",
              color: "#2563eb",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 10px",
            }}
          >
            <Lock style={{ width: "22px", height: "22px" }} />
          </div>

          <h3 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 800, color: "#0c1830" }}>
            {mode === "login" ? "Sign In to MU Cultural Club" : "Register Student / Executive Account"}
          </h3>
          <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
            {mode === "login"
              ? "Sign in with your account or use Demo Admin / Demo User below."
              : "Submit your details below. The Admin will review and confirm your membership."}
          </p>

          {/* Mode Switch Tabs */}
          {!registrationSuccessData && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "6px",
                background: "#f1f5f9",
                borderRadius: "12px",
                padding: "4px",
                marginTop: "16px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                }}
                style={{
                  background: mode === "login" ? "#ffffff" : "transparent",
                  color: mode === "login" ? "#0c1830" : "#64748b",
                  fontWeight: 700,
                  fontSize: "13px",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px",
                  cursor: "pointer",
                  boxShadow: mode === "login" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
                  transition: "all 0.2s",
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setErrorMsg(null);
                }}
                style={{
                  background: mode === "register" ? "#ffffff" : "transparent",
                  color: mode === "register" ? "#0c1830" : "#64748b",
                  fontWeight: 700,
                  fontSize: "13px",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px",
                  cursor: "pointer",
                  boxShadow: mode === "register" ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
                  transition: "all 0.2s",
                }}
              >
                Register Account
              </button>
            </div>
          )}
        </div>

        {/* Error message */}
        {errorMsg && (
          <div
            style={{
              margin: "0 28px 14px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "10px",
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "12px",
              color: "#b91c1c",
            }}
          >
            <AlertCircle style={{ width: "16px", height: "16px", flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Body */}
        <div style={{ padding: "0 28px 28px", overflowY: "auto", flexGrow: 1 }}>
          {registrationSuccessData ? (
            /* Registration Success View */
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "50%",
                  background: "#dcfce7",
                  color: "#16a34a",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 14px",
                }}
              >
                <CheckCircle2 style={{ width: "32px", height: "32px" }} />
              </div>
              <h4 style={{ margin: "0 0 8px", fontSize: "18px", fontWeight: 800, color: "#0c1830" }}>
                Registration Submitted!
              </h4>
              <p style={{ fontSize: "13px", color: "#475569", lineHeight: 1.6, marginBottom: "16px" }}>
                Thank you, <strong>{registrationSuccessData.name}</strong>. Your registration for{" "}
                <strong>{registrationSuccessData.email}</strong> has been sent to the Club Admin.
              </p>

              <div
                style={{
                  background: "#f8fafc",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  padding: "14px",
                  textAlign: "left",
                  fontSize: "12px",
                  color: "#334155",
                  marginBottom: "20px",
                  display: "grid",
                  gap: "6px",
                }}
              >
                <div>
                  <strong>Student ID:</strong> {registrationSuccessData.studentId}
                </div>
                <div>
                  <strong>Applied Designation:</strong> {registrationSuccessData.appliedRole}
                </div>
                <div>
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      background: "#fef3c7",
                      color: "#b45309",
                      padding: "2px 8px",
                      borderRadius: "6px",
                      fontWeight: 700,
                      fontSize: "11px",
                    }}
                  >
                    Pending Admin Confirmation
                  </span>
                </div>
                <div style={{ marginTop: "4px", color: "#64748b", fontSize: "11px" }}>
                  Once the Admin accepts your registration, you can sign in directly with your email and password.
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setRegistrationSuccessData(null);
                    setMode("login");
                    setLoginEmail(registrationSuccessData.email);
                  }}
                  style={{
                    flex: 1,
                    background: "#2563eb",
                    color: "white",
                    fontWeight: 700,
                    fontSize: "13px",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Proceed to Sign In
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  style={{
                    background: "#f1f5f9",
                    color: "#475569",
                    fontWeight: 600,
                    fontSize: "13px",
                    padding: "10px 18px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          ) : mode === "login" ? (
            /* Direct Sign In + Demo Admin & Demo User */
            <div>
              <form onSubmit={handleLoginSubmit} style={{ display: "grid", gap: "14px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    EMAIL ADDRESS *
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Enter your email address"
                      style={{
                        width: "100%",
                        padding: "9px 12px 9px 36px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        color: "#0f172a",
                        background: "#ffffff",
                      }}
                    />
                    <Mail
                      style={{
                        position: "absolute",
                        left: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "16px",
                        height: "16px",
                        color: "#94a3b8",
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    PASSWORD *
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      style={{
                        width: "100%",
                        padding: "9px 12px 9px 36px",
                        borderRadius: "8px",
                        border: "1px solid #cbd5e1",
                        fontSize: "13px",
                        color: "#0f172a",
                        background: "#ffffff",
                      }}
                    />
                    <Key
                      style={{
                        position: "absolute",
                        left: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "16px",
                        height: "16px",
                        color: "#94a3b8",
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  style={{
                    background: "#2563eb",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: "13px",
                    padding: "11px",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    boxShadow: "0 4px 14px rgba(37, 99, 235, 0.25)",
                    marginTop: "6px",
                  }}
                >
                  Sign In
                </button>
              </form>

              {/* Demo Admin & Demo User Quick Sign-In */}
              <div
                style={{
                  marginTop: "20px",
                  padding: "14px 16px",
                  borderRadius: "12px",
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  display: "grid",
                  gap: "10px",
                }}
              >
                <div style={{ fontSize: "11px", fontWeight: 800, color: "#475569", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  Quick Demo Sign-In
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={handleDemoAdminLogin}
                    style={{
                      background: "#0f172a",
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      textAlign: "left",
                      display: "grid",
                      gap: "2px",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 800, fontSize: "12px", color: "#fbbf24" }}>
                      <ShieldCheck style={{ width: "14px", height: "14px" }} />
                      Demo Admin
                    </span>
                    <span style={{ fontSize: "10px", color: "#cbd5e1" }}>{DEFAULT_ADMIN.email}</span>
                    <span style={{ fontSize: "10px", color: "#94a3b8" }}>Pass: {DEFAULT_ADMIN.password}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDemoUserLogin}
                    style={{
                      background: "#eff6ff",
                      color: "#1e3a8a",
                      border: "1px solid #bfdbfe",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      textAlign: "left",
                      display: "grid",
                      gap: "2px",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 800, fontSize: "12px", color: "#1d4ed8" }}>
                      <User style={{ width: "14px", height: "14px" }} />
                      Demo User
                    </span>
                    <span style={{ fontSize: "10px", color: "#334155" }}>{DEFAULT_DEMO_USER.email}</span>
                    <span style={{ fontSize: "10px", color: "#64748b" }}>Pass: {DEFAULT_DEMO_USER.password}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Direct Single-Step Registration Form */
            <form onSubmit={handleRegisterSubmit} style={{ display: "grid", gap: "12px" }}>
              {/* Full Name */}
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                  FULL NAME *
                </label>
                <input
                  type="text"
                  required
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  placeholder="e.g. Farhan Kabir"
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              {/* Email & Password */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="yourname@metrouni.edu.bd"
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
                    PASSWORD *
                  </label>
                  <input
                    type="password"
                    required
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    placeholder="Create Password"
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

              {/* Student ID & Batch */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    STUDENT ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.studentId}
                    onChange={(e) => setRegForm({ ...regForm, studentId: e.target.value })}
                    placeholder="e.g. 231-115-089"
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
                    BATCH / SESSION *
                  </label>
                  <input
                    type="text"
                    required
                    value={regForm.batch}
                    onChange={(e) => setRegForm({ ...regForm, batch: e.target.value })}
                    placeholder="e.g. 56th Batch"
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
                  ACADEMIC DEPARTMENT *
                </label>
                <select
                  value={regForm.department}
                  onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                    background: "#ffffff",
                  }}
                >
                  <option value="Dept. of Computer Science & Engineering (CSE)">Dept. of Computer Science &amp; Engineering (CSE)</option>
                  <option value="Dept. of Software Engineering (SWE)">Dept. of Software Engineering (SWE)</option>
                  <option value="Dept. of Electrical & Electronic Engineering (EEE)">Dept. of Electrical &amp; Electronic Engineering (EEE)</option>
                  <option value="Dept. of Business Administration (BBA)">Dept. of Business Administration (BBA)</option>
                  <option value="Dept. of English">Dept. of English</option>
                  <option value="Dept. of Law & Justice">Dept. of Law &amp; Justice</option>
                  <option value="Dept. of Economics">Dept. of Economics</option>
                </select>
              </div>

              {/* Applied Role */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px solid #e2e8f0",
                  borderRadius: "10px",
                  padding: "10px 14px",
                }}
              >
                <label style={{ display: "block", fontSize: "11px", fontWeight: 800, color: "#0c1830", marginBottom: "6px" }}>
                  APPLYING AS:
                </label>
                <div style={{ display: "flex", gap: "16px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600, color: "#1e293b", cursor: "pointer" }}>
                    <input
                      type="radio"
                      name="appliedRole"
                      checked={regForm.appliedRole === "Executive Member"}
                      onChange={() => setRegForm({ ...regForm, appliedRole: "Executive Member" })}
                    />
                    <span>Executive Member</span>
                  </label>
                  <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: 600, color: "#1e293b", cursor: "pointer" }}>
                    <input
                      type="radio"
                      name="appliedRole"
                      checked={regForm.appliedRole === "General Member"}
                      onChange={() => setRegForm({ ...regForm, appliedRole: "General Member" })}
                    />
                    <span>General Member</span>
                  </label>
                </div>
                <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
                  {regForm.appliedRole === "Executive Member"
                    ? "✓ Requires manual confirmation and portfolio verification by the Admin."
                    : "✓ Standard club membership for events, workshops, and auditions."}
                </div>
              </div>

              {/* Wing & Phone */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    DESIRED CULTURAL WING
                  </label>
                  <select
                    value={regForm.appliedWing}
                    onChange={(e) => setRegForm({ ...regForm, appliedWing: e.target.value })}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      fontSize: "13px",
                      background: "#ffffff",
                    }}
                  >
                    <option value="Music (Vocal & Instruments)">Music (Vocal &amp; Instruments)</option>
                    <option value="Classical & Contemporary Dance">Classical &amp; Contemporary Dance</option>
                    <option value="Theatre & Stage Drama">Theatre &amp; Stage Drama</option>
                    <option value="Poetry, Recitation & Literature">Poetry, Recitation &amp; Literature</option>
                    <option value="Event Logistics & Stage Management">Event Logistics &amp; Stage Management</option>
                    <option value="Media, Sound & Photography">Media, Sound &amp; Photography</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                    CONTACT PHONE
                  </label>
                  <input
                    type="tel"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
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

              {/* Submit */}
              <button
                type="submit"
                style={{
                  background: "#2563eb",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "13px",
                  padding: "11px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(37, 99, 235, 0.25)",
                  marginTop: "6px",
                }}
              >
                Submit Registration
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
