const v = (n) => `rgb(var(--${n}) / <alpha-value>)`;
export default {
  future: { hoverOnlyWhenSupported: true },
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: { extend: {
    colors: { paper: v("paper"), sheet: v("sheet"), ink: v("ink"), muted: v("muted"), line: v("line"), ok: v("ok"), bad: v("bad"), level: { DEFAULT: v("level"), soft: v("level-soft") } },
    fontFamily: { display: ["Overpass", "system-ui", "sans-serif"], sans: ["Overpass", "system-ui", "sans-serif"] },
    borderRadius: { xl2: "0.875rem" },
  } },
};
