export type ThemeId = "neon" | "retro" | "minimal" | "ocean" | "sunset";

export interface Theme {
  id: ThemeId;
  label: string;
  highlightColor: string;
  inactiveColor: string;
  strokeColor: string;
  textColor: string;
  background: string;
  fontFamily?: string;
  subtitlePosition: { bottom: number; height: number };
}

export const themes: Record<ThemeId, Theme> = {
  neon: {
    id: "neon",
    label: "Neon",
    highlightColor: "#39E508",
    inactiveColor: "#1E8A00",
    strokeColor: "black",
    textColor: "white",
    background: "white",
    fontFamily: undefined,
    subtitlePosition: { bottom: 350, height: 150 },
  },
  retro: {
    id: "retro",
    label: "Retro",
    highlightColor: "#FF6B35",
    inactiveColor: "#D4561E",
    strokeColor: "#2D1B00",
    textColor: "#FFF3E0",
    background: "#2D1B00",
    fontFamily: undefined,
    subtitlePosition: { bottom: 320, height: 180 },
  },
  minimal: {
    id: "minimal",
    label: "Minimal",
    highlightColor: "#FFFFFF",
    inactiveColor: "rgba(255,255,255,0.6)",
    strokeColor: "transparent",
    textColor: "white",
    background: "black",
    fontFamily: undefined,
    subtitlePosition: { bottom: 380, height: 120 },
  },
  ocean: {
    id: "ocean",
    label: "Ocean",
    highlightColor: "#00E5FF",
    inactiveColor: "#0088AA",
    strokeColor: "#001F3F",
    textColor: "#E0F7FA",
    background: "#001F3F",
    fontFamily: undefined,
    subtitlePosition: { bottom: 350, height: 150 },
  },
  sunset: {
    id: "sunset",
    label: "Sunset",
    highlightColor: "#FF6B9D",
    inactiveColor: "#C44569",
    strokeColor: "#2D0A1E",
    textColor: "#FFE0EC",
    background: "#2D0A1E",
    fontFamily: undefined,
    subtitlePosition: { bottom: 350, height: 150 },
  },
};
