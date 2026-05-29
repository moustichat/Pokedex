export type AppTheme = "light" | "dark";

export type Palette = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  border: string;
};

export const palettes: Record<AppTheme, Palette> = {
  light: {
    background: "#F4F7FB",
    surface: "#FFFFFF",
    surfaceAlt: "#E8EEF8",
    text: "#152033",
    muted: "#62708A",
    accent: "#D62828",
    accentSoft: "#FFE5E5",
    border: "#D7E0EE",
  },
  dark: {
    background: "#08111F",
    surface: "#111B2C",
    surfaceAlt: "#18253A",
    text: "#F5F7FB",
    muted: "#9DABC3",
    accent: "#FFB703",
    accentSoft: "#322100",
    border: "#24324A",
  },
};