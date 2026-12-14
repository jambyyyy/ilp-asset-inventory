module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { navy: { DEFAULT: "#0b1a4a", deep: "#08123a", bar: "#1a1a66" }, ilp: { DEFAULT: "#1d5fd8", dark: "#164bb0" } },
    fontFamily: { sans: ["var(--font-poppins)", "sans-serif"] } } },
};
