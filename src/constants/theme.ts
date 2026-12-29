export const Colors = {
  light: {
    text: "#1A1718",
    background: "#F6F3F0",
    backgroundElement: "#E7E2DE",
    backgroundSelected: "#D4CEC9",
    textSecondary: "#3F3A3D",
  },
  dark: {
    text: "#E4E1E5",
    background: "#131316",
    backgroundElement: "#1F1F22",
    backgroundSelected: "#353437",
    textSecondary: "#C8C6C9",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
