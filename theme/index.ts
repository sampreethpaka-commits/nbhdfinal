export const Theme = {
  colors: {
    background: "#F8F6F1", // Warm Ivory
    surface: "#FFFFFF",
    textPrimary: "#1B2430",
    textSecondary: "#666D7A",
    gold: "#C8A24D",
    goldSoft: "rgba(200, 162, 77, 0.15)",
    indigo: "#1F315F",
    border: "#EAE5DD",
    success: "#28B463",
    warning: "#F5A623",
    error: "#E74C3C",
    surfaceMuted: "#F3EFE8",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    xl: 24,
    xxl: 28,
    round: 9999,
  },
  fonts: {
    display: "System", // Manrope if loaded, system default display fallback
    sans: "System",    // Inter if loaded, system default body fallback
  },
};
export type AppTheme = typeof Theme;
export default Theme;
