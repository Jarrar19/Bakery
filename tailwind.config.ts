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
        primary: "#FF4081",     // Berry Pop Pink
        secondary: "#00E676",   // Mint Frosting
        accent: "#FFEA00",      // Sunshine Yellow
        background: "#FAFAFA",  // Sugar White
        text: "#2C0E37",        // Deep Grape
      },
      fontFamily: {
        heading: ["var(--font-fredoka)", "sans-serif"], 
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem', 
      }
    },
  },
  plugins: [],
};
export default config;