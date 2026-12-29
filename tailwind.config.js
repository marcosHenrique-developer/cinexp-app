const plugin = require("tailwindcss/plugin");

const playfairBold = "PlayfairDisplay_700Bold";
const playfairSemibold = "PlayfairDisplay_600SemiBold";
const dmSans = "DMSans_400Regular";
const dmSansSemibold = "DMSans_600SemiBold";
const dmSansBold = "DMSans_700Bold";
const jetbrains = "JetBrainsMono_600SemiBold";

/** @type {Record<string, { fontFamily: string, fontSize: string, lineHeight: string, letterSpacing?: string }>} */
const typography = {
  "display-lg": {
    fontFamily: playfairBold,
    fontSize: "40px",
    lineHeight: "46px",
    letterSpacing: "-0.5px",
  },
  "display-lg-mobile": {
    fontFamily: playfairBold,
    fontSize: "28px",
    lineHeight: "34px",
    letterSpacing: "-0.25px",
  },
  "headline-lg": {
    fontFamily: playfairSemibold,
    fontSize: "34px",
    lineHeight: "40px",
    letterSpacing: "-0.25px",
  },
  "headline-lg-mobile": {
    fontFamily: playfairSemibold,
    fontSize: "24px",
    lineHeight: "30px",
    letterSpacing: "-0.2px",
  },
  "headline-md": {
    fontFamily: playfairSemibold,
    fontSize: "22px",
    lineHeight: "28px",
  },
  "title-lg": {
    fontFamily: dmSansBold,
    fontSize: "18px",
    lineHeight: "24px",
  },
  "title-md": {
    fontFamily: dmSansSemibold,
    fontSize: "16px",
    lineHeight: "22px",
  },
  "body-lg": {
    fontFamily: dmSans,
    fontSize: "15px",
    lineHeight: "22px",
  },
  "body-md": {
    fontFamily: dmSans,
    fontSize: "14px",
    lineHeight: "20px",
  },
  "body-sm": {
    fontFamily: dmSans,
    fontSize: "12px",
    lineHeight: "17px",
  },
  "label-lg": {
    fontFamily: dmSansSemibold,
    fontSize: "14px",
    lineHeight: "20px",
  },
  "label-md": {
    fontFamily: dmSansSemibold,
    fontSize: "12px",
    lineHeight: "16px",
  },
  "label-sm": {
    fontFamily: dmSansSemibold,
    fontSize: "12px",
    lineHeight: "16px",
  },
  "mono-md": {
    fontFamily: jetbrains,
    fontSize: "13px",
    lineHeight: "18px",
  },
  "mono-sm": {
    fontFamily: jetbrains,
    fontSize: "12px",
    lineHeight: "16px",
  },
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    borderRadius: {
      none: "0px",
      sm: "4px",
      DEFAULT: "8px",
      md: "12px",
      lg: "16px",
      full: "9999px",
    },
    extend: {
      colors: {
        "imdb-badge": "var(--color-imdb-badge)",
        "on-imdb-badge": "var(--color-on-imdb-badge)",
        primary: "var(--color-primary)",
        "on-primary": "var(--color-on-primary)",
        "primary-container": "var(--color-primary-container)",
        "on-primary-container": "var(--color-on-primary-container)",
        secondary: "var(--color-secondary)",
        "on-secondary": "var(--color-on-secondary)",
        "secondary-container": "var(--color-secondary-container)",
        "on-secondary-container": "var(--color-on-secondary-container)",
        tertiary: "var(--color-tertiary)",
        "on-tertiary": "var(--color-on-tertiary)",
        error: "var(--color-error)",
        "on-error": "var(--color-on-error)",
        background: "var(--color-background)",
        "on-background": "var(--color-on-background)",
        surface: "var(--color-surface)",
        "surface-container-lowest": "var(--color-surface-container-lowest)",
        "surface-container-low": "var(--color-surface-container-low)",
        "surface-container": "var(--color-surface-container)",
        "surface-container-high": "var(--color-surface-container-high)",
        "surface-container-highest": "var(--color-surface-container-highest)",
        "on-surface": "var(--color-on-surface)",
        "surface-variant": "var(--color-surface-variant)",
        "on-surface-variant": "var(--color-on-surface-variant)",
        outline: "var(--color-outline)",
        "outline-variant": "var(--color-outline-variant)",
        foreground: "var(--color-foreground)",
        muted: "var(--color-muted)",
        element: "var(--color-element)",
        selected: "var(--color-selected)",
        splash: "var(--color-splash)",
        input: "var(--color-input)",
        "container-input": "var(--color-container-input)",
        "input-fill": "var(--color-input-fill)",
        "container-border": "var(--color-container-border)",
        "input-placeholder": "var(--color-input-placeholder)",
        "button-fill": "var(--color-button-fill)",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "12px",
        "gutter-lg": "16px",
        "gutter-xl": "24px",
        section: "32px",
        "page-margin": "16px",
      },
      transitionDuration: {
        "state-change": "120ms",
        "surface-enter": "220ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [
    plugin(function ({ addUtilities }) {
      addUtilities(
        Object.fromEntries(
          Object.entries(typography).map(([name, style]) => [
            `.text-${name}`,
            style,
          ]),
        ),
      );
    }),
  ],
};
