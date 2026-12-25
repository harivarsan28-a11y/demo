export type Mode = "dark" | "light";

export interface Palette {
  value: string; // start color
  mid: string; // middle color
  to: string; // end color
  ink: string; // text color on top of the gradient (buttons, badges)
}

export interface ThemeOption {
  name: string;
  dark: Palette; // bright tones for the dark background
  light: Palette; // deeper tones that stay readable on the light background
}

export const themeOptions: ThemeOption[] = [
  {
    name: "Blue",
    dark: { value: "#60A5FA", mid: "#38BDF8", to: "#818CF8", ink: "#06122B" },
    light: { value: "#1D4ED8", mid: "#2563EB", to: "#0EA5E9", ink: "#FFFFFF" },
  },
  {
    name: "Sunrise",
    dark: { value: "#FF8A65", mid: "#F472B6", to: "#A78BFA", ink: "#1F0A16" },
    light: { value: "#F2643D", mid: "#E0457B", to: "#7C4DDB", ink: "#FFFFFF" },
  },
  {
    name: "Electric",
    dark: { value: "#D4FF3F", mid: "#3DF5D8", to: "#4F8CFF", ink: "#0A0F05" },
    light: { value: "#65A30D", mid: "#0D9488", to: "#2563EB", ink: "#FFFFFF" },
  },
  {
    name: "Royal",
    dark: { value: "#6366F1", mid: "#A855F7", to: "#22D3EE", ink: "#FFFFFF" },
    light: { value: "#4F46E5", mid: "#9333EA", to: "#0891B2", ink: "#FFFFFF" },
  },
  {
    name: "Coral",
    dark: { value: "#FF7A59", mid: "#FF4D8D", to: "#7C5CFF", ink: "#FFFFFF" },
    light: { value: "#EA580C", mid: "#DB2777", to: "#6D28D9", ink: "#FFFFFF" },
  },
  {
    name: "Aqua",
    dark: { value: "#2DD4BF", mid: "#38BDF8", to: "#818CF8", ink: "#04121A" },
    light: { value: "#0D9488", mid: "#0284C7", to: "#4F46E5", ink: "#FFFFFF" },
  },
  {
    name: "Rose",
    dark: { value: "#FDA4AF", mid: "#F0ABFC", to: "#C4B5FD", ink: "#2A0F1C" },
    light: { value: "#E11D48", mid: "#C026D3", to: "#7C3AED", ink: "#FFFFFF" },
  },
  {
    name: "Gold",
    dark: { value: "#FDE68A", mid: "#F5B942", to: "#E8743D", ink: "#1A1205" },
    light: { value: "#CA8A04", mid: "#D97706", to: "#C2410C", ink: "#FFFFFF" },
  },
];

export const gradientOf = (p: Palette) => `linear-gradient(135deg, ${p.value}, ${p.mid}, ${p.to})`;
