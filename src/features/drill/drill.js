import { matchesAny } from "@/shared/lib/text";

export const STREAK_TO_CLOSE = 2;

export const DRILL_SIZE = 10;

export const plain = (e) =>
  e
    .replace(/\[([^\]]*)\]/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

export const bracketed = (e) => {
  var t;
  return (t = e.match(/\[([^\]]*)\]/)) == null ? undefined : t[1];
};

export function drillKind(e) {
  return plain(e.wrong) || e.context ? "edit" : "recall";
}

export function drillQueue(e) {
  return e
    .filter((t) => !t.resolved && plain(t.correct))
    .sort((t, n) => (t.streak ?? 0) - (n.streak ?? 0) || (t.lastDrillAt ?? 0) - (n.lastDrillAt ?? 0) || t.createdAt - n.createdAt)
    .slice(0, DRILL_SIZE);
}

export const isCorrect = (e, t) => matchesAny(t, [plain(e.correct)]);

export function afterAnswer(e, t, n = Date.now()) {
  const r = t ? (e.streak ?? 0) + 1 : 0;
  return {
    ...e,
    streak: r,
    lastDrillAt: n,
    resolved: r >= STREAK_TO_CLOSE,
  };
}
