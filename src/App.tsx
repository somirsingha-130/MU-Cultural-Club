import { useState, useEffect } from "react";
import { Camera, Search, User, LogIn, LogOut, ShieldCheck, Download, Lock, FolderOpen, ExternalLink } from "lucide-react";
import aboutLogoImage from "./assets/images/regenerated_image_1792323758547.jpg";
import footerLogoImage from "./assets/images/regenerated_image_1793054767224.jpg";
import ExecutivePage from "./components/ExecutivePage";
import ManagementPortal from "./components/ManagementPortal";
import SearchModal from "./components/SearchModal";
import AuthModal from "./components/AuthModal";
import AdminPanelModal from "./components/AdminPanelModal";
import AssetProtectionModal from "./components/AssetProtectionModal";
import NoticeSettingsModal from "./components/NoticeSettingsModal";
import { getNoticeConfig, NoticeConfig } from "./services/noticeService";
import {
  getCurrentUser,
  setCurrentUser,
  isAuthorizedToDownload,
  canAccessGallery,
  getAdminNotifications,
} from "./services/authService";
import { UserAccount, AdminNotification } from "./types/auth";

const FULL_GALLERY_DRIVE_URL =
  "https://drive.google.com/drive/folders/1ahusiuh1WEMXKEHL0awyMVbURfXbpz60?usp=drive_link";

const events = [
  {
    tag: "Performance",
    date: "Dec 25, 2026",
    title: "Annual Cultural Fest",
    place: "Main Auditorium",
    image: "/src/assets/images/fest_performance_stage_1792160183499.jpg",
    fallback: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=85",
    desc: "The flagship gala of Metropolitan University featuring orchestral choir ensembles, classical and contemporary dance fusions, and live performances by student bands.",
    time: "5:00 PM – 10:30 PM BST",
    highlights: ["Choir chorus of 40 vocalists", "Live Baul & Rabindra Sangeet", "Campus rock band finale"],
  },
  {
    tag: "Workshop",
    date: "Jan 12, 2027",
    title: "Dance & Singing Workshop",
    place: "Student Lounge",
    image: "/src/assets/images/workshop_music_dance_1792160184594.jpg",
    fallback: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=85",
    desc: "Intensive training session covering classical vocal breathing techniques, folk beat rhythms (Dadra & Kaharba), and choreographic stage movement.",
    time: "2:30 PM – 5:30 PM BST",
    highlights: ["Guest maestro masterclass", "Tabla & harmonium accompaniment", "Open auditions prep"],
  },
  {
    tag: "Literature",
    date: "Feb 06, 2027",
    title: "Poetry & Recitation Night",
    place: "Open Air Theatre",
    image: "/src/assets/images/poetry_acoustic_night_1792160184772.jpg",
    fallback: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=85",
    desc: "An intimate candle-lit evening celebrating timeless Bengali and English poetry, spoken-word storytelling, and gentle acoustic guitar harmonies.",
    time: "6:30 PM – 9:00 PM BST",
    highlights: ["Nazrul & Jibanananda retrospectives", "Original student spoken word", "Acoustic violin & guitar backdrop"],
  },
];


const stats = [
  ["♙", "100+", "Active Members"],
  ["▣", "5+", "Annual Events"],
  ["◊", "3+", "Performance Teams"],
  ["♡", "15+", "Years of Legacy"],
];

const gallery = [
  {
    url: "/src/assets/images/poetry_acoustic_night_1792160184772.jpg",
    fallback: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85",
    title: "Open Air Amphitheatre Concert",
  },
  {
    url: "/src/assets/images/fest_performance_stage_1792160183499.jpg",
    fallback: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=85",
    title: "Student Vocalists on Main Stage",
  },
  {
    url: "/src/assets/images/workshop_music_dance_1792160184594.jpg",
    fallback: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85",
    title: "Rehearsal and Dance Routine Session",
  },
  {
    url: "/src/assets/images/hero_cultural_fest_1792160182648.jpg",
    fallback: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=85",
    title: "Annual Grand Cultural Fest",
  },
];

function Icon({ type }: { type: "target" | "heart" | "bulb" }) {
  if (type === "target") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="1" className="fill-current" />
      </svg>
    );
  }
  if (type === "heart") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.8 4.7a5.4 5.4 0 0 0-7.7 0L12 5.8l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7L12 21l8.8-8.6a5.4 5.4 0 0 0 0-7.7Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 18h6M10 22h4M8.4 14.5A7 7 0 1 1 16 14c-1.2 1-1.5 1.8-1.5 2.5h-5c0-.8-.2-1.3-1.1-2Z" />
    </svg>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Modals & interactive states
  const [activeEvent, setActiveEvent] = useState<(typeof events)[0] | null>(null);
  const [rsvpSaved, setRsvpSaved] = useState<Record<string, boolean>>({});

  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState(false);

  // Hero background state with localStorage persistence
  const [heroBg, setHeroBg] = useState<string>(() => {
    const saved = localStorage.getItem("mu_custom_hero_bg");
    if (saved && !saved.includes("555602994")) {
      return saved;
    }
    return "/assets/aistudio/DSCF5832_ddacd7b7.jpg";
  });

  const handleHeroPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setHeroBg(result);
        try {
          localStorage.setItem("mu_custom_hero_bg", result);
        } catch {
          // Ignore quota error if base64 string exceeds storage limit
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResetHeroBg = (e: React.MouseEvent) => {
    e.stopPropagation();
    localStorage.removeItem("mu_custom_hero_bg");
    setHeroBg("/assets/aistudio/DSCF5832_ddacd7b7.jpg");
  };

  // Active page view ('home' | 'executive' | 'portal')
  const [activePage, setActivePage] = useState<"home" | "executive" | "portal">(() => {
    if (window.location.hash === "#committee") return "executive";
    if (
      (window.location.hash === "#portal" || window.location.hash === "#dashboard") &&
      getCurrentUser()?.role === "admin"
    ) {
      return "portal";
    }
    return "home";
  });

  // Notice Bar and Alert Banner configuration state
  const [noticeConfig, setNoticeConfig] = useState<NoticeConfig>(() => getNoticeConfig());
  const [showMarqueeNotice, setShowMarqueeNotice] = useState(true);
  const [showAlertBanner, setShowAlertBanner] = useState(true);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  // User Authentication & Security States
  const [currentUser, setCurrentUserState] = useState<UserAccount | null>(() => getCurrentUser());
  const [adminNotifs, setAdminNotifs] = useState<AdminNotification[]>(() => getAdminNotifications());
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"login" | "register">("login");
  const [authNoticeMessage, setAuthNoticeMessage] = useState<string | null>(null);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isProtectionModalOpen, setIsProtectionModalOpen] = useState(false);
  const [protectionAssetName, setProtectionAssetName] = useState<string>("this photo");

  // Sync auth, notifications & notice bar with localStorage custom events
  useEffect(() => {
    const handleAuthChange = () => {
      setCurrentUserState(getCurrentUser());
    };
    const handleNotifChange = () => {
      setAdminNotifs(getAdminNotifications());
    };
    const handleNoticeChange = (e: Event) => {
      const customEvent = e as CustomEvent<NoticeConfig>;
      if (customEvent.detail) {
        setNoticeConfig(customEvent.detail);
      } else {
        setNoticeConfig(getNoticeConfig());
      }
    };

    window.addEventListener("mucc_auth_state_changed", handleAuthChange);
    window.addEventListener("mucc_users_updated", handleAuthChange);
    window.addEventListener("mucc_notification_added", handleNotifChange);
    window.addEventListener("mucc_notice_updated", handleNoticeChange);

    return () => {
      window.removeEventListener("mucc_auth_state_changed", handleAuthChange);
      window.removeEventListener("mucc_users_updated", handleAuthChange);
      window.removeEventListener("mucc_notification_added", handleNotifChange);
      window.removeEventListener("mucc_notice_updated", handleNoticeChange);
    };
  }, []);

  // Automatically exit Management Portal if user logs out or is not an admin
  useEffect(() => {
    if (activePage === "portal" && currentUser?.role !== "admin") {
      setActivePage("home");
      if (window.location.hash === "#portal" || window.location.hash === "#dashboard") {
        history.pushState(null, "", window.location.pathname);
      }
    }
  }, [activePage, currentUser]);

  // Global search shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Intercept unauthorized right-click save and drag-save on photos/media
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName.toLowerCase() === "img" || target.closest("img"))) {
        if (!isAuthorizedToDownload(currentUser)) {
          e.preventDefault();
          const imgEl = target.tagName.toLowerCase() === "img" ? (target as HTMLImageElement) : target.closest("img");
          const imgTitle = imgEl?.alt || "this official photo";
          setProtectionAssetName(imgTitle);
          setIsProtectionModalOpen(true);
        }
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName.toLowerCase() === "img" || target.closest("img"))) {
        if (!isAuthorizedToDownload(currentUser)) {
          e.preventDefault();
          const imgEl = target.tagName.toLowerCase() === "img" ? (target as HTMLImageElement) : target.closest("img");
          const imgTitle = imgEl?.alt || "this official photo";
          setProtectionAssetName(imgTitle);
          setIsProtectionModalOpen(true);
        }
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("dragstart", handleDragStart);
    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("dragstart", handleDragStart);
    };
  }, [currentUser]);

  // Method to handle user saving or downloading any image
  const handleAttemptDownload = (assetUrl: string, assetTitle?: string) => {
    if (!isAuthorizedToDownload(currentUser)) {
      setProtectionAssetName(assetTitle || "this photo");
      setIsProtectionModalOpen(true);
      return;
    }
    // If authorized, download the image
    const link = document.createElement("a");
    link.href = assetUrl;
    link.download = `${(assetTitle || "mu-cultural-club").toLowerCase().replace(/[^a-z0-9]/g, "-")}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === "#committee") {
        setActivePage("executive");
      } else if (window.location.hash === "#portal" || window.location.hash === "#dashboard") {
        if (getCurrentUser()?.role === "admin") {
          setActivePage("portal");
        } else {
          setActivePage("home");
          history.pushState(null, "", window.location.pathname);
        }
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    if (id === "committee") {
      setActivePage("executive");
      window.location.hash = "#committee";
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (id === "portal" || id === "dashboard") {
      if (currentUser?.role !== "admin") {
        setAuthNoticeMessage("The Management Portal is restricted strictly to the Club Administrator. Please sign in as Admin.");
        setAuthModalMode("login");
        setIsAuthModalOpen(true);
        return;
      }
      setActivePage("portal");
      window.location.hash = "#portal";
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActivePage("home");
    if (window.location.hash === "#committee" || window.location.hash === "#portal") {
      history.pushState(null, "", window.location.pathname);
    }

    if (id === "gallery" && !canAccessGallery(currentUser)) {
      setAuthNoticeMessage("The Photo Gallery is restricted exclusively to verified General Members and Executive Members. Please sign in or register.");
      setAuthModalMode("login");
      setIsAuthModalOpen(true);
    }

    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 60);
  };

  return (
    <div className="site-shell">
      {/* ==================== NOTICE BAR (OPTION 1: MARQUEE) ==================== */}
      {noticeConfig.marqueeEnabled && showMarqueeNotice && (
        <div
          id="marqueeNotice"
          className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white py-2 px-4 shadow-md sticky top-0 z-50 overflow-hidden flex items-center"
          style={{ zIndex: 100 }}
        >
          <div className="flex items-center gap-2 z-10 bg-indigo-900/40 backdrop-blur-sm px-3 py-1 rounded text-xs font-bold tracking-wide shrink-0">
            <span>{noticeConfig.marqueeBadge || "📢 NOTICE"}</span>
          </div>
          <div className="overflow-hidden w-full whitespace-nowrap relative ml-2 mr-2">
            <div
              className="animate-marquee text-sm font-medium"
              style={{ animationDuration: `${noticeConfig.marqueeSpeedSeconds || 30}s` }}
            >
              {noticeConfig.marqueeText}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 z-10">
            <button
              type="button"
              onClick={() => setShowMarqueeNotice(false)}
              className="text-white/80 hover:text-white text-lg font-bold shrink-0 cursor-pointer bg-transparent border-none px-1"
              aria-label="Dismiss marquee notice"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* ==================== DISMISSIBLE ALERT BANNER (OPTION 2) ==================== */}
      {noticeConfig.alertBannerEnabled && showAlertBanner && (
        <div
          id="alertBanner"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-3 text-sm flex justify-between items-center z-40 relative"
        >
          <div className="max-w-7xl mx-auto flex items-center gap-2 text-center md:text-left flex-wrap justify-center">
            <span className="text-lg">{noticeConfig.alertBannerIcon || "✨"}</span>
            <span className="font-semibold">{noticeConfig.alertBannerTitle}</span>
            <span>{noticeConfig.alertBannerMessage}</span>
            <button
              type="button"
              onClick={() => {
                const target = noticeConfig.alertBannerLinkTarget || "#portal";
                if (target === "#portal" || target === "#dashboard") {
                  handleNavClick("portal");
                } else if (target === "#committee") {
                  handleNavClick("committee");
                } else {
                  handleNavClick(target.replace("#", ""));
                }
              }}
              className="text-amber-700 underline font-bold hover:text-amber-900 ml-1 cursor-pointer bg-transparent border-none p-0 inline"
            >
              {noticeConfig.alertBannerLinkText || "View Details"}
            </button>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {currentUser?.role === "admin" && (
              <button
                type="button"
                onClick={() => setIsNoticeModalOpen(true)}
                className="text-amber-800 hover:text-amber-950 bg-amber-200/60 hover:bg-amber-200 text-xs font-semibold px-2 py-0.5 rounded border border-amber-300 cursor-pointer flex items-center gap-1"
                title="Edit Alert Banner Announcement"
              >
                <span>⚙️ Edit</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAlertBanner(false)}
              className="text-amber-800 hover:text-amber-950 text-xl font-bold px-1 cursor-pointer bg-transparent border-none"
              aria-label="Dismiss alert banner"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* --- TOP BAR NAVIGATION --- */}
      <header className="topbar">
        <a
          className="brand"
          href="https://metrouni.edu.bd/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Metropolitan University official website"
          title="Visit Metropolitan University official website"
        >
          <span className="brand-seal">
            <img
              src="/metropolitan-university-bangladesh-logo-png_seeklogo-386522.png"
              alt="Metropolitan University Logo"
              style={{
                width: "51.5556px",
                height: "45.5556px",
                objectFit: "contain",
                marginRight: "0px",
                marginLeft: "0px",
                marginBottom: "0px",
                paddingBottom: "0px",
                paddingTop: "0px",
                display: "block",
              }}
            />
          </span>
          <span>
            <strong
              style={{
                width: "206.903px",
                height: "19.4965px",
                marginRight: "7px",
                marginBottom: "0px",
                marginLeft: "3px",
              }}
            >
              Metropolitan University
            </strong>
            <small
              style={{
                fontFamily: "system-ui, -apple-system, sans-serif",
                fontWeight: "bold",
                textAlign: "center",
                marginTop: "2px",
                marginBottom: "2px",
                paddingBottom: "0px",
                paddingTop: "0px",
                paddingLeft: "5px",
                width: "200.903px",
                height: "21px",
              }}
            >
              B A N G L A D E S H
            </small>
          </span>
        </a>

        <nav className={menuOpen ? "nav nav-open" : "nav"} aria-label="Main navigation">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("home");
            }}
          >
            Home
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("about");
            }}
          >
            About
          </a>
          <a
            href="#activities"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("activities");
            }}
          >
            Activities
          </a>
          <a
            href="#committee"
            style={activePage === "executive" ? { color: "#fbbf24", opacity: 1, fontWeight: 700 } : {}}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("committee");
            }}
          >
            Executive Committee
          </a>
          {currentUser?.role === "admin" && (
            <a
              href="#portal"
              style={activePage === "portal" ? { color: "#fbbf24", opacity: 1, fontWeight: 700 } : {}}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("portal");
              }}
            >
              Management Portal
            </a>
          )}
          <a
            href="#gallery"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("gallery");
            }}
          >
            Gallery
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("contact");
            }}
          >
            Contact
          </a>
        </nav>

        {/* Topbar Actions: Search & Auth */}
        <div className="topbar-actions">
          {/* Quick Search Button */}
          <button
            type="button"
            className="topbar-search-btn"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search club activities, events, and committee"
          >
            <Search size={14} />
            <span style={{ display: "inline-block" }}>Search...</span>
          </button>

          {/* User Account / Admin Dashboard Trigger */}
          {currentUser ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {currentUser.role === "admin" && (
                <button
                  type="button"
                  className="topbar-admin-btn"
                  onClick={() => setIsAdminPanelOpen(true)}
                  title="Open Admin Control Panel"
                >
                  <ShieldCheck size={14} />
                  <span>Admin Panel</span>
                  {adminNotifs.filter((n) => !n.read).length > 0 && (
                    <span className="topbar-badge">
                      {adminNotifs.filter((n) => !n.read).length}
                    </span>
                  )}
                </button>
              )}

              {currentUser.role === "executive_member" && (
                <span className="topbar-user-badge executive" title="Confirmed Executive Member">
                  ★ Exec: {currentUser.name.split(" ")[0]}
                </span>
              )}

              {currentUser.role === "general_member" && (
                <span className="topbar-user-badge verified" title="Verified Member">
                  ✓ Member: {currentUser.name.split(" ")[0]}
                </span>
              )}

              {currentUser.role === "pending" && (
                <span className="topbar-user-badge pending" title="Registration submitted, awaiting Admin confirmation">
                  ⏳ Pending
                </span>
              )}

              <button
                type="button"
                className="topbar-logout-btn"
                onClick={() => setCurrentUser(null)}
                title="Log out of session"
              >
                Log Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="topbar-auth-btn"
              onClick={() => {
                setAuthNoticeMessage(null);
                setAuthModalMode("login");
                setIsAuthModalOpen(true);
              }}
            >
              <LogIn size={13} />
              <span>Sign In / Register</span>
            </button>
          )}
        </div>

        <button
          className="menu-button"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span style={menuOpen ? { transform: "rotate(45deg) translate(5px, 5px)" } : {}} />
          <span style={menuOpen ? { opacity: 0 } : {}} />
          <span style={menuOpen ? { transform: "rotate(-45deg) translate(5px, -5px)" } : {}} />
        </button>
      </header>

      <main>
        {activePage === "executive" ? (
          <ExecutivePage
            isAdmin={currentUser?.role === "admin"}
            onNavigateHome={(sec) => handleNavClick(sec || "home")}
          />
        ) : activePage === "portal" && currentUser?.role === "admin" ? (
          <ManagementPortal
            currentUser={currentUser}
            onNavigateHome={() => handleNavClick("home")}
            onOpenExecutivePage={() => handleNavClick("committee")}
          />
        ) : (
          <>
            {/* --- HERO SECTION --- */}
        <section
          className="hero"
          id="home"
          style={{
            backgroundImage: `linear-gradient(rgba(12, 24, 48, 0.82), rgba(12, 24, 48, 0.9)), url("${heroBg}")`,
            backgroundSize: "cover",
            backgroundPosition: "center 25%",
          }}
        >
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="eyebrow gold">Metropolitan University Cultural Club</p>
            <h1>
              Uniting Hearts Through <em>Culture</em> and Creativity
            </h1>
            <div className="hero-actions">
              <a
                className="button button-primary"
                href="#activities"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("activities");
                }}
              >
                Explore Our Activities <span>→</span>
              </a>
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setAuthNoticeMessage("Register for MU Cultural Club membership. The Admin will review and confirm your account.");
                  setAuthModalMode("register");
                  setIsAuthModalOpen(true);
                }}
              >
                Join MUCC
              </button>
            </div>
          </div>
          <div className="hero-wave" />
        </section>

        {/* --- STATS BAR --- */}
        <section className="stats" aria-label="Club highlights">
          {stats.map(([icon, number, label]) => (
            <div className="stat" key={label}>
              <span className="stat-icon">{icon}</span>
              <strong>{number}</strong>
              <small>{label}</small>
            </div>
          ))}
        </section>

        {/* --- ABOUT SECTION --- */}
        <section className="about section" id="about">
          <div className="about-mark" aria-label="MU Cultural Club logo">
            <img
              src={aboutLogoImage}
              alt="MU Cultural Club Official Logo"
              onError={(e) => {
                e.currentTarget.src = "/mucc-logo.svg";
              }}
              style={{
                width: "100%",
                maxWidth: "360px",
                maxHeight: "360px",
                objectFit: "contain",
                margin: "auto",
                display: "block",
              }}
            />
          </div>

          <div className="about-copy">
            <p className="eyebrow">Core Purpose</p>
            <h2>Defining Culture at Metropolitan University</h2>
            <p className="lead">
              The MU Cultural Club is more than just an organization; it is a
              family. We strive to maintain the traditional essence of our
              heritage while embracing modern creative expressions. Our
              mission is to ensure every student finds a voice through the arts.
            </p>
            <div className="principles">
              <div>
                <span className="principle-icon blue">
                  <Icon type="target" />
                </span>
                <p>
                  <strong>Our Mission</strong>
                  <small>
                    To create an inclusive platform where students can express
                    their artistic passions and celebrate cultural diversity.
                  </small>
                </p>
              </div>
              <div>
                <span className="principle-icon violet">
                  <Icon type="heart" />
                </span>
                <p>
                  <strong>Our Values</strong>
                  <small>
                    Rooted in respect, integrity, and creative excellence, we
                    foster an environment of mutual growth and institutional pride.
                  </small>
                </p>
              </div>
              <div>
                <span className="principle-icon yellow">
                  <Icon type="bulb" />
                </span>
                <p>
                  <strong>Our Vision</strong>
                  <small>
                    Becoming the premier cultural hub in the region, recognized
                    for excellence in performing arts and community engagement.
                  </small>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* --- UPCOMING ACTIVITIES SECTION --- */}
        <section className="events section" id="activities">
          <div className="section-heading row-heading">
            <div>
              <p className="eyebrow">Stay Updated</p>
              <h2>Upcoming Activities</h2>
            </div>
            <button
              className="outline-link"
              type="button"
              onClick={() => setActiveEvent(events[0])}
            >
              View All Events <span>›</span>
            </button>
          </div>

          <div className="event-grid">
            {events.map((event) => (
              <article className="event-card" key={event.title}>
                <div className="event-image">
                  <img
                    src={event.image}
                    alt={event.title}
                    onError={(e) => {
                      e.currentTarget.src = event.fallback;
                    }}
                  />
                  <span>{event.tag}</span>
                </div>
                <div className="event-copy">
                  <time>{event.date}</time>
                  <h3>{event.title}</h3>
                  <div className="event-meta">
                    <span>◉ {event.place}</span>
                    <button
                      type="button"
                      onClick={() => setActiveEvent(event)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#2563eb",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: "0.8rem",
                      }}
                    >
                      Details →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>


        {/* --- MOMENTS THAT DEFINE US (GALLERY) --- */}
        <section className="gallery section" id="gallery">
          <div className="section-heading centered">
            <p className="eyebrow gold">
              {canAccessGallery(currentUser) ? "Visual Stories" : "Members Only Access"}
            </p>
            <h2>Moments that Define Us</h2>
            <p>
              {canAccessGallery(currentUser)
                ? "Take a glimpse into the vibrant world of MU Cultural Club. From grand stage performances to intimate workshops, every moment is a celebration of talent."
                : "The official MU Cultural Club photo gallery and performance archives are reserved exclusively for verified General Members and Executive Members."}
            </p>
          </div>

          {canAccessGallery(currentUser) ? (
            <>
              <div className="gallery-grid">
                <img
                  className="gallery-main protected-asset"
                  src={gallery[0].url}
                  alt={gallery[0].title}
                  onClick={() => setActivePhoto(gallery[0].url)}
                  onError={(e) => {
                    e.currentTarget.src = gallery[0].fallback;
                  }}
                />
                <img
                  className="protected-asset"
                  src={gallery[1].url}
                  alt={gallery[1].title}
                  onClick={() => setActivePhoto(gallery[1].url)}
                  onError={(e) => {
                    e.currentTarget.src = gallery[1].fallback;
                  }}
                />
                <img
                  className="protected-asset"
                  src={gallery[2].url}
                  alt={gallery[2].title}
                  onClick={() => setActivePhoto(gallery[2].url)}
                  onError={(e) => {
                    e.currentTarget.src = gallery[2].fallback;
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
                <a
                  href={FULL_GALLERY_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button button-purple"
                  style={{ gap: "10px" }}
                >
                  <FolderOpen size={15} />
                  <span>Enter Full Gallery</span>
                  <ExternalLink size={14} />
                </a>
                <p style={{ fontSize: "12px", color: "#64748b", margin: 0 }}>
                  Opens the official MUCC Google Drive photo folder to view &amp; upload club photographs.
                </p>
              </div>
            </>
          ) : (
            <div
              style={{
                position: "relative",
                borderRadius: "20px",
                overflow: "hidden",
                border: "1px solid #cbd5e1",
                background: "linear-gradient(135deg, #07144e 0%, #0f172a 100%)",
                boxShadow: "0 20px 40px rgba(7, 20, 78, 0.25)",
                padding: "3.5rem 1.5rem",
                textAlign: "center",
                color: "white",
              }}
            >
              {/* Blurred background preview */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0.12,
                  backgroundImage: `url("${gallery[0].url}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  filter: "blur(14px)",
                  pointerEvents: "none",
                }}
              />

              <div style={{ position: "relative", zIndex: 2, maxWidth: "620px", margin: "0 auto" }}>
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    background: "rgba(248, 200, 27, 0.15)",
                    border: "1px solid #f8c81b",
                    color: "#f8c81b",
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 1.2rem",
                  }}
                >
                  <Lock style={{ width: "28px", height: "28px" }} />
                </div>

                <div
                  style={{
                    display: "inline-block",
                    background: "rgba(248, 200, 27, 0.2)",
                    color: "#f8c81b",
                    fontSize: "11px",
                    fontWeight: 800,
                    padding: "4px 14px",
                    borderRadius: "9999px",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    marginBottom: "1rem",
                    border: "1px solid rgba(248, 200, 27, 0.35)",
                  }}
                >
                  General &amp; Executive Members Only
                </div>

                <h3
                  style={{
                    fontSize: "clamp(22px, 3vw, 30px)",
                    fontWeight: 800,
                    margin: "0 0 0.8rem",
                    color: "#ffffff",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Photo Gallery Access Locked
                </h3>

                <p
                  style={{
                    fontSize: "14px",
                    color: "#cbd5e1",
                    lineHeight: 1.7,
                    margin: "0 auto 1.8rem",
                    maxWidth: "520px",
                  }}
                >
                  Only approved <strong>General Members</strong> and <strong>Executive Members</strong> can visit the gallery
                  and download event photographs. All registrations must be reviewed and confirmed by the MUCC Admin before access is granted.
                </p>

                {currentUser?.role === "pending" ? (
                  <div
                    style={{
                      background: "rgba(254, 243, 199, 0.15)",
                      border: "1px solid #f59e0b",
                      borderRadius: "12px",
                      padding: "12px 18px",
                      fontSize: "13px",
                      color: "#fef3c7",
                      marginBottom: "1.5rem",
                      display: "inline-block",
                    }}
                  >
                    ⏳ <strong>Registration Pending:</strong> Your account ({currentUser.name}) is currently awaiting
                    manual confirmation from the Admin. Once accepted, full gallery access will unlock automatically.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      justifyContent: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setAuthNoticeMessage("Please sign in with your verified General Member or Executive Member account to access the photo gallery.");
                        setAuthModalMode("login");
                        setIsAuthModalOpen(true);
                      }}
                      style={{
                        background: "linear-gradient(135deg, #f8c81b 0%, #eab308 100%)",
                        color: "#07144e",
                        fontWeight: 800,
                        fontSize: "13px",
                        padding: "12px 24px",
                        borderRadius: "9999px",
                        border: "none",
                        cursor: "pointer",
                        boxShadow: "0 6px 20px rgba(248, 200, 27, 0.35)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <LogIn style={{ width: "16px", height: "16px" }} />
                      <span>Sign In as Member</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAuthNoticeMessage("Register as an Executive or General Member. The Admin will review and manually confirm your membership.");
                        setAuthModalMode("register");
                        setIsAuthModalOpen(true);
                      }}
                      style={{
                        background: "rgba(255, 255, 255, 0.12)",
                        color: "#ffffff",
                        border: "1px solid rgba(255, 255, 255, 0.35)",
                        fontWeight: 700,
                        fontSize: "13px",
                        padding: "12px 24px",
                        borderRadius: "9999px",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <User style={{ width: "16px", height: "16px" }} />
                      <span>Register for Membership</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* --- BE PART OF OUR LEGACY / JOIN --- */}
        <section className="join">
          <div className="join-card">
            <h2>Be Part of Our Legacy</h2>
            <p>
              Whether you're a singer, dancer, poet, organizer, or simply a
              culture enthusiast, there's a place for you in our club. Join us
              to develop your skills and make lifelong memories.
            </p>
            <div>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  setAuthNoticeMessage("Register for MU Cultural Club membership. The Admin will review and confirm your account.");
                  setAuthModalMode("register");
                  setIsAuthModalOpen(true);
                }}
              >
                Apply for Membership
              </button>
              <a
                className="button button-outline"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick("contact");
                }}
              >
                Contact Our Team
              </a>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      {/* --- FOOTER --- */}
      <footer id="contact">
        <div className="footer-grid">
          <div className="footer-about">
            <a
              className="footer-brand"
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("home");
              }}
            >
              <span className="brand-seal" style={{ width: "38px", height: "38px", border: "2px solid #ffffff", padding: "3px" }}>
                <img
                  src={footerLogoImage}
                  alt="Metropolitan University Cultural Club Logo"
                  style={{ width: "100%", height: "100%", objectFit: "contain" }}
                />
              </span>
              MU Cultural Club
            </a>
            <p>
              Celebrating culture, fostering creativity, and building a vibrant
              student community at Metropolitan University. Join us in our
              journey of artistic expression.
            </p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("about");
              }}
            >
              About Us
            </a>
            <a
              href="#activities"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("activities");
              }}
            >
              Events & Workshops
            </a>
            <a
              href="#committee"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("committee");
              }}
            >
              Executive Committee
            </a>
            <a
              href="#gallery"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick("gallery");
              }}
            >
              Gallery
            </a>
          </div>
          <div>
            <h3>Contact Us</h3>
            <p>⌾ Metropolitan University Campus, Bateshwar, Sylhet</p>
            <p>✉ culturalclub@metrouni.edu.bd</p>
            <p>⌕ +880 1234-567890</p>
          </div>
          <div>
            <h3>Follow Us</h3>
            <div className="socials">
              <a href="#contact" aria-label="Facebook">
                f
              </a>
              <a href="#contact" aria-label="Instagram">
                ◎
              </a>
              <a
                href="#contact"
                aria-label="Community"
                onClick={(e) => {
                  e.preventDefault();
                  setContactSuccess(true);
                  setTimeout(() => setContactSuccess(false), 3000);
                }}
              >
                ◈
              </a>
            </div>
            {contactSuccess && (
              <div style={{ fontSize: "0.75rem", color: "#16a34a", marginTop: "0.5rem" }}>
                ✓ Community updates subscribed!
              </div>
            )}
          </div>
        </div>
        <div className="copyright">© 2026 MU Cultural Club. All rights reserved.</div>
      </footer>

      {/* --- EVENT DETAILS MODAL --- */}
      {activeEvent && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(12, 24, 48, 0.75)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
          onClick={() => setActiveEvent(null)}
        >
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              maxWidth: "520px",
              width: "100%",
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ height: "200px", position: "relative" }}>
              <img
                src={activeEvent.image}
                alt={activeEvent.title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  e.currentTarget.src = activeEvent.fallback;
                }}
              />
              <span
                style={{
                  position: "absolute",
                  top: "12px",
                  right: "12px",
                  background: "rgba(15, 23, 42, 0.8)",
                  color: "white",
                  padding: "0.25rem 0.75rem",
                  borderRadius: "6px",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                {activeEvent.tag}
              </span>
            </div>
            <div style={{ padding: "1.75rem" }}>
              <div style={{ fontSize: "0.75rem", color: "#2563eb", fontWeight: 700, marginBottom: "0.3rem" }}>
                {activeEvent.date} · {activeEvent.time}
              </div>
              <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#1e293b", marginBottom: "0.5rem" }}>
                {activeEvent.title}
              </h3>
              <div style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "1rem" }}>
                📍 Venue: <strong>{activeEvent.place}</strong>, Bateshwar Campus
              </div>
              <p style={{ fontSize: "0.9rem", color: "#475569", lineHeight: 1.6, marginBottom: "1.2rem" }}>
                {activeEvent.desc}
              </p>
              <div style={{ marginBottom: "1.5rem" }}>
                <strong style={{ fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "1px", color: "#1e293b" }}>
                  Key Highlights:
                </strong>
                <ul style={{ paddingLeft: "1.2rem", marginTop: "0.4rem", fontSize: "0.85rem", color: "#475569" }}>
                  {activeEvent.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    setRsvpSaved((prev) => ({
                      ...prev,
                      [activeEvent.title]: !prev[activeEvent.title],
                    }));
                  }}
                  style={{
                    flex: 1,
                    padding: "0.75rem",
                    borderRadius: "10px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    border: "none",
                    background: rsvpSaved[activeEvent.title] ? "#16a34a" : "#2563eb",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  {rsvpSaved[activeEvent.title] ? "✓ Reserved / Attending" : "RSVP & Reserve Seat"}
                </button>
                <button
                  type="button"
                  onClick={() => handleAttemptDownload(activeEvent.image, `${activeEvent.title} Official Banner`)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "0.75rem 1rem",
                    borderRadius: "10px",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    border: "1px solid #cbd5e1",
                    background: "#f1f5f9",
                    color: "#1e293b",
                    cursor: "pointer",
                  }}
                  title={isAuthorizedToDownload(currentUser) ? "Download event banner" : "Login required to download"}
                >
                  <Download size={15} />
                  <span>Poster</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveEvent(null)}
                  style={{
                    padding: "0.75rem 1.25rem",
                    borderRadius: "10px",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    border: "1px solid #cbd5e1",
                    background: "#f8fafc",
                    color: "#475569",
                    cursor: "pointer",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- LIGHTBOX MODAL --- */}
      {activePhoto && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(0,0,0,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            cursor: "zoom-out",
          }}
          onClick={() => setActivePhoto(null)}
        >
          <div
            style={{
              position: "relative",
              maxWidth: "92vw",
              maxHeight: "85vh",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activePhoto}
              alt="MU Cultural Club Photo"
              className="protected-asset"
              style={{
                maxHeight: "75vh",
                maxWidth: "90vw",
                objectFit: "contain",
                borderRadius: "12px",
                boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
              }}
            />
            {/* Download / Save photo button */}
            <div
              style={{
                marginTop: "16px",
                display: "flex",
                gap: "12px",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                onClick={() => handleAttemptDownload(activePhoto, "MU Cultural Club Photo")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  background: isAuthorizedToDownload(currentUser)
                    ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
                    : "linear-gradient(135deg, #f8c81b 0%, #eab308 100%)",
                  color: isAuthorizedToDownload(currentUser) ? "#ffffff" : "#07144e",
                  border: "none",
                  padding: "10px 22px",
                  borderRadius: "9999px",
                  fontSize: "0.85rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
                  transition: "all 0.2s ease",
                }}
              >
                {isAuthorizedToDownload(currentUser) ? (
                  <>
                    <Download size={15} />
                    <span>Download High-Res Photo</span>
                  </>
                ) : (
                  <>
                    <Lock size={15} />
                    <span>Save / Download (Login Required)</span>
                  </>
                )}
              </button>
              {isAuthorizedToDownload(currentUser) && (
                <a
                  href={FULL_GALLERY_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    background: "rgba(139, 77, 188, 0.92)",
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.25)",
                    padding: "10px 18px",
                    borderRadius: "9999px",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <FolderOpen size={14} />
                  <span>Open Drive Gallery</span>
                  <ExternalLink size={13} />
                </a>
              )}
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                style={{
                  background: "rgba(255,255,255,0.15)",
                  color: "#e2e8f0",
                  border: "1px solid rgba(255,255,255,0.3)",
                  padding: "10px 18px",
                  borderRadius: "9999px",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- SEARCH MODAL (Site-Wide Instant Search) --- */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectEvent={(evt) => {
          setActiveEvent(evt);
        }}
        onSelectExecutive={() => {
          setActivePage("executive");
          window.location.hash = "#committee";
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onSelectPhoto={(photoUrl) => {
          if (!canAccessGallery(currentUser)) {
            setProtectionAssetName("this gallery photograph");
            setAuthNoticeMessage("The Photo Gallery is restricted exclusively to verified General Members and Executive Members. Please sign in or register to get access.");
            setIsProtectionModalOpen(true);
          } else {
            setActivePhoto(photoUrl);
          }
        }}
        onNavigateSection={(secId) => {
          handleNavClick(secId);
        }}
      />

      {/* --- AUTHENTICATION MODAL (Student Login & Registration) --- */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthNoticeMessage(null);
        }}
        onSuccess={(user) => {
          setCurrentUserState(user);
          setIsAuthModalOpen(false);
          setAuthNoticeMessage(null);
        }}
        initialMode={authModalMode}
        noticeMessage={authNoticeMessage}
      />

      {/* --- ADMIN DASHBOARD & APPROVALS PANEL --- */}
      <AdminPanelModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        currentAdminEmail={currentUser?.email || "admin@metrouni.edu.bd"}
      />

      {/* --- ASSET SECURITY & DOWNLOAD PROTECTION MODAL --- */}
      <AssetProtectionModal
        isOpen={isProtectionModalOpen}
        onClose={() => setIsProtectionModalOpen(false)}
        onOpenLogin={() => {
          setIsProtectionModalOpen(false);
          setAuthModalMode("login");
          setAuthNoticeMessage("Please sign in to save or download official Metropolitan University club photos.");
          setIsAuthModalOpen(true);
        }}
        onOpenRegister={() => {
          setIsProtectionModalOpen(false);
          setAuthModalMode("register");
          setAuthNoticeMessage("Register as an Executive or General Member to unlock high-resolution media downloads.");
          setIsAuthModalOpen(true);
        }}
        assetName={protectionAssetName}
      />

      {/* --- NOTICE BAR & ALERT BANNER CONFIGURATION MODAL (ADMIN ONLY) --- */}
      {currentUser?.role === "admin" && (
        <NoticeSettingsModal
          isOpen={isNoticeModalOpen}
          onClose={() => setIsNoticeModalOpen(false)}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
