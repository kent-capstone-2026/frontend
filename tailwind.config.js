/** @type {import('tailwindcss').Config} */
// Design tokens come from the UI library so NativeWind classes and components never drift apart.
// Tailwind loads this config through jiti, which transpiles the TypeScript module on the fly.
const { palette, colors } = require("./src/ui/theme/colors");

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Raw scales: bg-paper-100, text-bark-800, bg-moss-600 …
        paper: palette.paper,
        bark: palette.bark,
        moss: palette.moss,
        clay: palette.clay,
        ochre: palette.ochre,
        slate: palette.slate,
        berry: palette.berry,
        // Semantic aliases: bg-surface-page, text-ink-muted, border-line-default, bg-accent-primary
        surface: colors.surface,
        ink: colors.text,
        line: colors.border,
        accent: colors.accent,
        success: { DEFAULT: colors.success, bg: colors.successBg },
        warning: { DEFAULT: colors.warning, bg: colors.warningBg },
        danger: { DEFAULT: colors.danger, bg: colors.dangerBg },
        info: { DEFAULT: colors.info, bg: colors.infoBg },
      },
      // Each weight is its own family (see src/ui/theme/typography.ts); font-weight does not select weights on native.
      fontFamily: {
        display: ["YoungSerif_400Regular"],
        body: ["BricolageGrotesque_400Regular"],
        "body-light": ["BricolageGrotesque_300Light"],
        "body-medium": ["BricolageGrotesque_500Medium"],
        "body-semibold": ["BricolageGrotesque_600SemiBold"],
        "body-bold": ["BricolageGrotesque_700Bold"],
        mono: ["IBMPlexMono_400Regular"],
        "mono-medium": ["IBMPlexMono_500Medium"],
        "mono-semibold": ["IBMPlexMono_600SemiBold"],
      },
      fontSize: {
        "2xs": "11px", xs: "12px", sm: "14px", base: "16px", md: "18px", lg: "22px", xl: "28px", "2xl": "36px", "3xl": "48px", "4xl": "64px",
      },
      borderRadius: {
        xs: "4px", sm: "8px", md: "12px", lg: "18px", xl: "28px", pill: "999px",
      },
      borderWidth: { DEFAULT: "1.5px", "1.5": "1.5px" },
    },
  },
  plugins: [],
};
