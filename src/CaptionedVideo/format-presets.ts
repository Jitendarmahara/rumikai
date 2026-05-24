export type FormatId = "tiktok" | "youtube" | "instagram";

export interface FormatPreset {
  id: FormatId;
  label: string;
  width: number;
  height: number;
  description: string;
}

export const formatPresets: Record<FormatId, FormatPreset> = {
  tiktok: {
    id: "tiktok",
    label: "TikTok / Reels",
    width: 1080,
    height: 1920,
    description: "9:16 portrait - TikTok, Instagram Reels, YouTube Shorts",
  },
  youtube: {
    id: "youtube",
    label: "YouTube",
    width: 1920,
    height: 1080,
    description: "16:9 landscape - YouTube, Vimeo",
  },
  instagram: {
    id: "instagram",
    label: "Instagram Square",
    width: 1080,
    height: 1080,
    description: "1:1 square - Instagram feed",
  },
};
