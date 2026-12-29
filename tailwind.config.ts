import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#9A4A28",       // Baked Crust Terracotta
        "primary-dark": "#7D3B1F",
        secondary: "#4B5A45",     // Herb Sage
        accent: "#C89B54",        // Golden Brioche
        background: "#F6F1E8",    // Unbleached Linen
        surface: "#FFFDF9",       // Flour White
        parchment: "#EDE4D6",     // Toasted Parchment
        line: "#DFD3C3",          // Warm Hairline Border
        text: "#231712",          // Rich Espresso Ink
        muted: "#635147",         // Roasted Cocoa
      },
      fontFamily: {
        heading: ["var(--font-newsreader)", "Georgia", "serif"],
        body: ["var(--font-instrument-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
