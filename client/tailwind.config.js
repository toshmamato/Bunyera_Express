module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#0B0B0D",
        surface: "#151518",
        "surface-elevated": "#1C1C21",
        gold: "#D6B36A",
        "gold-light": "#E5C88B",
        "gold-dark": "#B6934B",
        ivory: "#F5F0E6",
        muted: "#A6A6A6",
        "border-subtle": "rgba(214, 179, 106, 0.16)",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 20px 50px rgba(0, 0, 0, 0.55)",
        "gold-glow": "0 0 30px rgba(214, 179, 106, 0.18)",
      },
      letterSpacing: {
        editorial: "0.2em",
      },
    },
  },
  plugins: [],
};
