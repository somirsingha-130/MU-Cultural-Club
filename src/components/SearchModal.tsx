import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  X,
  Calendar,
  Users,
  Image as ImageIcon,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { DEFAULT_EXECUTIVE_MEMBERS, ExecutiveMember } from "../data/executiveData";

interface SearchResultItem {
  id: string;
  type: "event" | "executive" | "gallery" | "info";
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  image?: string;
  actionId?: string;
  data?: any;
}

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEvent: (event: any) => void;
  onSelectExecutive: () => void;
  onSelectPhoto: (photoUrl: string) => void;
  onNavigateSection: (sectionId: string) => void;
}

export default function SearchModal({
  isOpen,
  onClose,
  onSelectEvent,
  onSelectExecutive,
  onSelectPhoto,
  onNavigateSection,
}: SearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Searchable database
  const events = [
    {
      id: "ev-1",
      title: "Annual Cultural Fest 2026",
      subtitle: "Dec 25, 2026 · Main Auditorium",
      date: "Dec 25, 2026",
      place: "Main Auditorium",
      time: "5:00 PM – 10:30 PM BST",
      tag: "Performance",
      image: "/src/assets/images/fest_performance_stage_1792160183499.jpg",
      fallback: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=85",
      desc: "The flagship gala of Metropolitan University featuring orchestral choir ensembles, classical and contemporary dance fusions, and live performances by student bands.",
      highlights: ["Choir chorus of 40 vocalists", "Live Baul & Rabindra Sangeet", "Campus rock band finale"],
    },
    {
      id: "ev-2",
      title: "Dance & Singing Masterclass Workshop",
      subtitle: "Jan 12, 2027 · Student Lounge",
      date: "Jan 12, 2027",
      place: "Student Lounge",
      time: "2:30 PM – 5:30 PM BST",
      tag: "Workshop",
      image: "/src/assets/images/workshop_music_dance_1792160184594.jpg",
      fallback: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=85",
      desc: "Intensive training session covering classical vocal breathing techniques, folk beat rhythms (Dadra & Kaharba), and choreographic stage movement.",
      highlights: ["Guest maestro masterclass", "Tabla & harmonium accompaniment", "Open auditions prep"],
    },
    {
      id: "ev-3",
      title: "Poetry & Acoustic Recitation Night",
      subtitle: "Feb 06, 2027 · Open Air Amphitheatre",
      date: "Feb 06, 2027",
      place: "Open Air Theatre",
      time: "6:30 PM – 9:00 PM BST",
      tag: "Literature",
      image: "/src/assets/images/poetry_acoustic_night_1792160184772.jpg",
      fallback: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=900&q=85",
      desc: "An intimate candle-lit evening celebrating timeless Bengali and English poetry, spoken-word storytelling, and gentle acoustic guitar harmonies.",
      highlights: ["Nazrul & Jibanananda retrospectives", "Original student spoken word", "Acoustic violin & guitar backdrop"],
    },
    {
      id: "ev-4",
      title: "Basanta Utsav (Spring Welcoming Festival)",
      subtitle: "Feb 14, 2027 · Central Plaza",
      date: "Feb 14, 2027",
      place: "Central Campus Plaza",
      time: "9:00 AM – 3:00 PM BST",
      tag: "Festival",
      image: "/src/assets/images/fest_performance_stage_1792160183499.jpg",
      fallback: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=85",
      desc: "Welcoming Falgun with yellow attire, traditional sweets, festive alpana street paintings, folk dance performances, and flute melodies under the spring sky.",
      highlights: ["Campus-wide floral procession", "Folk dance showcase", "Alpana artistry competition"],
    },
  ];

  // Load custom executive members if saved
  let executiveList: ExecutiveMember[] = DEFAULT_EXECUTIVE_MEMBERS;
  try {
    const saved = localStorage.getItem("mucc_executive_members");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) executiveList = parsed;
    }
  } catch (e) {
    // fallback
  }

  const galleryList = [
    {
      id: "gal-1",
      title: "Open Air Amphitheatre Concert",
      subtitle: "Campus Green Lawn · Stage Sound",
      url: "/src/assets/images/poetry_acoustic_night_1792160184772.jpg",
      desc: "Live acoustic guitars, flutes and student harmony under ambient lights.",
    },
    {
      id: "gal-2",
      title: "Student Vocalists on Main Stage",
      subtitle: "Auditorium Grand Stage",
      url: "/src/assets/images/fest_performance_stage_1792160183499.jpg",
      desc: "Choral choir and lead vocalists performing traditional and folk melodies.",
    },
    {
      id: "gal-3",
      title: "Rehearsal and Dance Routine Session",
      subtitle: "Student Recreation Center",
      url: "/src/assets/images/workshop_music_dance_1792160184594.jpg",
      desc: "Intensive training, classical mudras, choreography sync and practice.",
    },
    {
      id: "gal-4",
      title: "Pahela Baishakh Bangla New Year Celebration",
      subtitle: "Cultural Stage Live",
      url: "/assets/aistudio/DSCF5832_ddacd7b7.jpg",
      desc: "Rabindra Sangeet, Baul music, guitar harmonies and cultural stage celebration.",
    },
  ];

  const infoList = [
    {
      id: "inf-1",
      title: "Executive Committee & Leadership",
      subtitle: "Executive Board 2025-2026",
      desc: "Executive leaders, wing directors, departments, and members directory.",
      actionId: "committee",
    },
    {
      id: "inf-2",
      title: "MU Cultural Club Constitution & By-Laws",
      subtitle: "Governance & Regulations",
      desc: "Official framework defining the club's 8 operational wings, annual elections, and procedures.",
      actionId: "committee",
    },
    {
      id: "inf-3",
      title: "About MU Cultural Club",
      subtitle: "Student Affairs Division",
      desc: "Discovering talent, promoting cultural heritage, and nurturing artistic performance at Metropolitan University.",
      actionId: "about",
    },
    {
      id: "inf-4",
      title: "Activities & Annual Festivals",
      subtitle: "Performances, Workshops & Exhibitions",
      desc: "Calendar of cultural programs, drama shows, competitions, and musical concerts.",
      actionId: "activities",
    },
    {
      id: "inf-5",
      title: "Gallery & Photo Archives",
      subtitle: "Visual Stories",
      desc: "Photographs of student performances, rehearsals, and celebrations.",
      actionId: "gallery",
    },
    {
      id: "inf-6",
      title: "Contact & Campus Location",
      subtitle: "Bateshwar, Sylhet Campus",
      desc: "Campus address, email (culturalclub@metrouni.edu.bd), phone contacts, and student lounge desk.",
      actionId: "contact",
    },
  ];

  // Compile search pool
  const allSearchItems: SearchResultItem[] = [
    ...events.map((e) => ({
      id: e.id,
      type: "event" as const,
      title: e.title,
      subtitle: e.subtitle,
      description: e.desc,
      badge: e.tag,
      image: e.image,
      data: e,
    })),
    ...executiveList.map((m) => ({
      id: m.id,
      type: "executive" as const,
      title: m.name,
      subtitle: `${m.role} · ${m.dept} (${m.batch})`,
      description: m.quote,
      badge: m.role,
      image: m.photo,
      data: m,
    })),
    ...galleryList.map((g) => ({
      id: g.id,
      type: "gallery" as const,
      title: g.title,
      subtitle: g.subtitle,
      description: g.desc,
      badge: "Gallery",
      image: g.url,
      data: g.url,
    })),
    ...infoList.map((i) => ({
      id: i.id,
      type: "info" as const,
      title: i.title,
      subtitle: i.subtitle,
      description: i.desc,
      badge: "Page Section",
      actionId: i.actionId,
    })),
  ];

  // Perform dynamic search only when user types something
  const cleanQ = query.trim().toLowerCase();
  const searchResults: SearchResultItem[] = cleanQ
    ? allSearchItems.filter((item) => {
        return (
          item.title.toLowerCase().includes(cleanQ) ||
          item.subtitle.toLowerCase().includes(cleanQ) ||
          item.description.toLowerCase().includes(cleanQ) ||
          item.badge.toLowerCase().includes(cleanQ)
        );
      })
    : [];

  const handleItemClick = (item: SearchResultItem) => {
    onClose();
    if (item.type === "event") {
      onSelectEvent(item.data);
    } else if (item.type === "executive") {
      onSelectExecutive();
    } else if (item.type === "gallery") {
      onSelectPhoto(item.data);
    } else if (item.type === "info" && item.actionId) {
      if (item.actionId === "committee") {
        onSelectExecutive();
      } else {
        onNavigateSection(item.actionId);
      }
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9000,
        background: "rgba(7, 20, 78, 0.7)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        padding: "5rem 1rem 2rem",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "18px",
          width: "min(640px, 96%)",
          maxHeight: "82vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 60px rgba(0,0,0,0.35)",
          border: "1px solid #e2e8f0",
          overflow: "hidden",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "#ffffff",
          }}
        >
          <Search style={{ width: "20px", height: "20px", color: "#2563eb", flexShrink: 0 }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type anything to search..."
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: "16px",
              color: "#0f172a",
              fontWeight: 500,
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              style={{
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: "24px",
                height: "24px",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                color: "#64748b",
              }}
            >
              <X style={{ width: "13px", height: "13px" }} />
            </button>
          )}
          <span
            style={{
              background: "#f1f5f9",
              color: "#64748b",
              fontSize: "10px",
              fontWeight: 700,
              padding: "4px 8px",
              borderRadius: "6px",
              textTransform: "uppercase",
            }}
          >
            ESC
          </span>
        </div>

        {/* Dynamic Search Content */}
        <div style={{ padding: "12px 16px", overflowY: "auto", flexGrow: 1, minHeight: "180px" }}>
          {!cleanQ ? (
            /* Clean empty state without pre-assigned recommendations */
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  background: "#eff6ff",
                  color: "#2563eb",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 12px",
                }}
              >
                <Search style={{ width: "22px", height: "22px" }} />
              </div>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#1e293b", marginBottom: "4px" }}>
                Search Anything
              </div>
              <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>
                Type any keyword to search across events, members, photos, and club information.
              </p>
            </div>
          ) : searchResults.length === 0 ? (
            /* No results state */
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
              <div style={{ fontSize: "15px", fontWeight: 700, color: "#1e293b", marginBottom: "4px" }}>
                No results found for &ldquo;{query}&rdquo;
              </div>
              <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>
                Please check the spelling or try a different search word.
              </p>
            </div>
          ) : (
            /* Matched Results */
            <div style={{ display: "grid", gap: "6px" }}>
              {searchResults.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleItemClick(item)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    background: "#ffffff",
                    border: "1px solid #f1f5f9",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f8fafc";
                    e.currentTarget.style.borderColor = "#cbd5e1";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#ffffff";
                    e.currentTarget.style.borderColor = "#f1f5f9";
                  }}
                >
                  {/* Thumbnail or Icon */}
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "10px",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "10px",
                        background: "#eff6ff",
                        color: "#2563eb",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      {item.type === "event" && <Calendar style={{ width: "18px", height: "18px" }} />}
                      {item.type === "executive" && <Users style={{ width: "18px", height: "18px" }} />}
                      {item.type === "gallery" && <ImageIcon style={{ width: "18px", height: "18px" }} />}
                      {item.type === "info" && <BookOpen style={{ width: "18px", height: "18px" }} />}
                    </div>
                  )}

                  {/* Text details */}
                  <div style={{ flexGrow: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          background: item.type === "executive" ? "#fef3c7" : "#eff6ff",
                          color: item.type === "executive" ? "#b45309" : "#2563eb",
                          padding: "2px 8px",
                          borderRadius: "10px",
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {item.badge}
                      </span>
                      <h4
                        style={{
                          margin: 0,
                          fontSize: "14px",
                          fontWeight: 700,
                          color: "#0f172a",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.title}
                      </h4>
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: "#64748b",
                        fontWeight: 600,
                        marginBottom: "2px",
                      }}
                    >
                      {item.subtitle}
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#475569",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.description}
                    </div>
                  </div>

                  {/* Arrow Indicator */}
                  <div style={{ color: "#94a3b8" }}>
                    <ArrowRight style={{ width: "15px", height: "15px" }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cleanQ && searchResults.length > 0 && (
          <div
            style={{
              padding: "10px 20px",
              background: "#f8fafc",
              borderTop: "1px solid #e2e8f0",
              fontSize: "11px",
              color: "#64748b",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>
              Found <strong>{searchResults.length}</strong> matching results
            </span>
            <span>Click any item to open</span>
          </div>
        )}
      </div>
    </div>
  );
}
