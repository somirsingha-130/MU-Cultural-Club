import React from "react";
import { Lock, ShieldAlert, ArrowRight, UserPlus, LogIn, X } from "lucide-react";

interface AssetProtectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  assetName?: string;
}

export default function AssetProtectionModal({
  isOpen,
  onClose,
  onOpenLogin,
  onOpenRegister,
  assetName = "this photo",
}: AssetProtectionModalProps) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9700,
        background: "rgba(7, 20, 78, 0.85)",
        backdropFilter: "blur(8px)",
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
          borderRadius: "22px",
          width: "min(460px, 96%)",
          padding: "2.2rem 2rem",
          boxShadow: "0 30px 70px rgba(0,0,0,0.4)",
          textAlign: "center",
          position: "relative",
          border: "1px solid #cbd5e1",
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
          }}
        >
          <X style={{ width: "16px", height: "16px" }} />
        </button>

        {/* Shield Icon Badge */}
        <div
          style={{
            width: "62px",
            height: "62px",
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#dc2626",
            display: "grid",
            placeItems: "center",
            margin: "0 auto 16px",
            boxShadow: "0 8px 20px rgba(220, 38, 38, 0.2)",
          }}
        >
          <Lock style={{ width: "28px", height: "28px" }} />
        </div>

        <span
          style={{
            display: "inline-block",
            background: "#fef3c7",
            color: "#b45309",
            fontSize: "11px",
            fontWeight: 800,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            padding: "4px 12px",
            borderRadius: "14px",
            marginBottom: "12px",
          }}
        >
          Protected Club Media
        </span>

        <h3
          style={{
            fontSize: "20px",
            fontWeight: 800,
            color: "#0c1830",
            margin: "0 0 10px",
            lineHeight: 1.3,
          }}
        >
          Registration or Sign In Required to Save / Download
        </h3>

        <p
          style={{
            fontSize: "13px",
            color: "#475569",
            lineHeight: 1.6,
            margin: "0 0 24px",
          }}
        >
          High-resolution photos, performance captures, and club assets are protected for authorized
          students and executive members of <strong>Metropolitan University Cultural Club</strong>.
          Please log in or register your student account to continue.
        </p>

        {/* Action Buttons */}
        <div style={{ display: "grid", gap: "10px" }}>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLogin();
            }}
            style={{
              background: "#2563eb",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "12px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              boxShadow: "0 4px 14px rgba(37, 99, 235, 0.3)",
            }}
          >
            <LogIn style={{ width: "16px", height: "16px" }} />
            <span>Sign In to Your Account</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenRegister();
            }}
            style={{
              background: "#f8fafc",
              color: "#0c1830",
              border: "1px solid #cbd5e1",
              borderRadius: "10px",
              padding: "12px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <UserPlus style={{ width: "16px", height: "16px", color: "#2563eb" }} />
            <span>Register as Student / Executive</span>
          </button>
        </div>

        <div style={{ marginTop: "16px" }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#94a3b8",
              fontSize: "12px",
              cursor: "pointer",
            }}
          >
            Continue browsing without downloading
          </button>
        </div>
      </div>
    </div>
  );
}
