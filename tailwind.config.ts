import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0B0B0F",
        primary: "#7C5CFF",
        secondary: "#00E5FF",
        accent: "#FF4D9D",
        text: "#EAEAF0",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-glow": "linear-gradient(135deg, #7C5CFF 0%, #00E5FF 50%, #FF4D9D 100%)",
      },
      boxShadow: {
        glow: "0 0 40px rgba(124, 92, 255, 0.4)",
        "glow-secondary": "0 0 40px rgba(0, 229, 255, 0.3)",
        "glow-accent": "0 0 40px rgba(255, 77, 157, 0.3)",
      },
      animation: {
        "gradient-shift": "gradient-shift 8s ease infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
