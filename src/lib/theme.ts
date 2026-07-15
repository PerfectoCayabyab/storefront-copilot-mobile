export const colors = {
  bg: "#0b1220",
  surface: "#111a2e",
  surfaceAlt: "#1a2440",
  border: "#233250",
  text: "#e8edf7",
  textDim: "#8b97ad",
  accent: "#34d399",
  accentDark: "#0f9d6e",
  danger: "#f87171",
  warning: "#fbbf24",
};

export const spacing = (n: number) => n * 4;

export const statusColors: Record<string, string> = {
  active: colors.accent,
  draft: colors.warning,
  archived: colors.textDim,
  pending: colors.warning,
  paid: colors.accent,
  fulfilled: "#60a5fa",
  refunded: colors.danger,
};
