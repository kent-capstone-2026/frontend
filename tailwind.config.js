/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // Keep in sync with `colors` in src/constants/theme.ts.
      colors: {
        paper: "#F2ECE1",
        card: "#FCF9F3",
        sand: "#E9E1D3",
        line: "#E4DCCD",
        ink: "#2B2620",
        muted: "#7D756A",
        forest: "#4D6E37",
        rust: "#BC5B34",
        mustard: "#E4C46A",
      },
    },
  },
  plugins: [],
};
