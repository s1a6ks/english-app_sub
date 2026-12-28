import { useState, useEffect } from "react";

export function parseHash(e) {
  const t = e.replace(/^#/, "").toLowerCase();
  return t.startsWith("level-")
    ? {
        name: "level",
        level: t.slice(6).toUpperCase(),
      }
    : t.startsWith("lesson-")
      ? {
          name: "lesson",
          sessionId: t.slice(7).toUpperCase(),
        }
      : t === "dictionary"
        ? {
            name: "dictionary",
          }
        : t === "mistakes"
          ? {
              name: "mistakes",
            }
          : t === "review"
            ? {
                name: "review",
              }
            : t.startsWith("review-")
              ? {
                  name: "review",
                  topic: t.slice(7),
                }
              : t === "train"
                ? { name: "train" }
                : t.startsWith("train-")
                  ? { name: "train", topic: t.slice(6) }
                  : t === "drill"
                    ? {
                        name: "drill",
                      }
                    : {
                        name: "home",
                      };
}

export function toHash(e) {
  switch (e.name) {
    case "home":
      return "#home";
    case "level":
      return `#level-${e.level.toLowerCase()}`;
    case "lesson":
      return `#lesson-${e.sessionId.toLowerCase()}`;
    case "dictionary":
      return "#dictionary";
    case "mistakes":
      return "#mistakes";
    case "review":
      return e.topic ? `#review-${e.topic}` : "#review";
    case "train":
      return e.topic ? `#train-${e.topic}` : "#train";
    case "drill":
      return "#drill";
  }
}

export function navigate(e) {
  const t = toHash(e);
  location.hash !== t && (location.hash = t);
  window.scrollTo({
    top: 0,
  });
}

export function useRoute() {
  const [e, t] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const n = () => t(parseHash(location.hash));
    window.addEventListener("hashchange", n);
    return () => window.removeEventListener("hashchange", n);
  }, []);
  return e;
}
