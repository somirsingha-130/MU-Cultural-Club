export interface NoticeConfig {
  marqueeEnabled: boolean;
  marqueeBadge: string;
  marqueeText: string;
  marqueeSpeedSeconds: number; // e.g. 30
  alertBannerEnabled: boolean;
  alertBannerIcon: string;
  alertBannerTitle: string;
  alertBannerMessage: string;
  alertBannerLinkText: string;
  alertBannerLinkTarget: string; // e.g. '#portal'
  lastUpdatedBy?: string;
  lastUpdatedAt?: string;
}

export const DEFAULT_NOTICE_CONFIG: NoticeConfig = {
  marqueeEnabled: true,
  marqueeBadge: "📢 NOTICE",
  marqueeText:
    "Welcome to the Metropolitan University Cultural Club! 🌟 Upcoming auditions for the Annual Cultural Fest will be held this Thursday at 4:00 PM in the Main Auditorium. Make sure to check your rehearsal schedules and register early!",
  marqueeSpeedSeconds: 30,
  alertBannerEnabled: false,
  alertBannerIcon: "✨",
  alertBannerTitle: "Cultural Club Lineup Update:",
  alertBannerMessage:
    "Check the Management Portal for updated rehearsal schedules and audition slots.",
  alertBannerLinkText: "View Details",
  alertBannerLinkTarget: "#portal",
  lastUpdatedBy: "Somir Singha",
  lastUpdatedAt: new Date().toISOString(),
};

const NOTICE_STORAGE_KEY = "mucc_notice_config_v2";

export function getNoticeConfig(): NoticeConfig {
  try {
    const raw = localStorage.getItem(NOTICE_STORAGE_KEY);
    if (!raw) return DEFAULT_NOTICE_CONFIG;
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_NOTICE_CONFIG, ...parsed };
    if (
      merged.lastUpdatedBy &&
      (merged.lastUpdatedBy.includes("Somir Sinha") ||
        merged.lastUpdatedBy.includes("Cadet Lance Corporal"))
    ) {
      merged.lastUpdatedBy = "Somir Singha";
    }
    return merged;
  } catch (err) {
    console.error("Failed to read notice config from localStorage:", err);
    return DEFAULT_NOTICE_CONFIG;
  }
}

export function saveNoticeConfig(updates: Partial<NoticeConfig>, authorName?: string): NoticeConfig {
  try {
    const current = getNoticeConfig();
    const updated: NoticeConfig = {
      ...current,
      ...updates,
      lastUpdatedBy: authorName || current.lastUpdatedBy,
      lastUpdatedAt: new Date().toISOString(),
    };
    localStorage.setItem(NOTICE_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("mucc_notice_updated", { detail: updated }));
    return updated;
  } catch (err) {
    console.error("Failed to save notice config:", err);
    return getNoticeConfig();
  }
}

export function resetNoticeConfig(): NoticeConfig {
  try {
    localStorage.removeItem(NOTICE_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("mucc_notice_updated", { detail: DEFAULT_NOTICE_CONFIG }));
    return DEFAULT_NOTICE_CONFIG;
  } catch (err) {
    console.error("Failed to reset notice config:", err);
    return DEFAULT_NOTICE_CONFIG;
  }
}
