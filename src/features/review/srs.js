export const INTERVALS = [0, 1, 3, 7, 14, 30, 60];

export const MAX_BOX = INTERVALS.length - 1;

export const SESSION_SIZE = 20;

export const MINUTE = 6e4;

export const DAY = 24 * 60 * MINUTE;

export const EARLY = 6 * 60 * MINUTE;

export const dueAt = (e) => e.nextReviewAt ?? e.addedAt;

export const inReview = (e) => e.status !== "known";

export const isDue = (e, t = Date.now()) => inReview(e) && dueAt(e) <= t;

export function dueWords(e, t = Date.now()) {
  return e.filter((n) => isDue(n, t)).sort((n, r) => (n.box ?? 0) - (r.box ?? 0) || dueAt(n) - dueAt(r));
}

export function dueTomorrow(e, t = Date.now()) {
  return e.filter((n) => inReview(n) && dueAt(n) > t && dueAt(n) <= t + DAY).length;
}

export function topicQueue(e, t = Date.now()) {
  const n = dueWords(e, t);
  return n.length ? n : e.filter(inReview).sort((r, s) => (r.lastReviewAt ?? 0) - (s.lastReviewAt ?? 0));
}

export function practice(e, t, n = Date.now()) {
  return !isDue(e, n) && (e.box ?? 0) > 0 && t !== "again"
    ? {
        ...e,
        lastReviewAt: n,
      }
    : grade(e, t, n);
}

export function grade(e, t, n = Date.now()) {
  const r = e.box ?? 0,
    s = {
      ...e,
      lastReviewAt: n,
      status: e.status === "new" ? "learning" : e.status,
    };
  if (t === "again")
    return {
      ...s,
      box: 0,
      lapses: (e.lapses ?? 0) + 1,
      nextReviewAt: n + 10 * MINUTE,
    };
  if (t === "hard") {
    const o = Math.max(1, r),
      u = Math.max(1, Math.round(INTERVALS[o] / 2));
    return {
      ...s,
      box: o,
      nextReviewAt: n + u * DAY - EARLY,
    };
  }
  const l = Math.min(r + 1, MAX_BOX);
  return {
    ...s,
    box: l,
    status: r === MAX_BOX ? "known" : s.status,
    nextReviewAt: n + INTERVALS[l] * DAY - EARLY,
  };
}

export const direction = (e) => ((e.box ?? 0) >= 2 ? "ua-en" : "en-ua");

export function nextLabel(e, t, n = Date.now()) {
  const r = (practice(e, t, n).nextReviewAt ?? n) - n + (t === "again" ? 0 : EARLY);
  if (r < 60 * MINUTE) return `${Math.round(r / MINUTE)} хв`;
  const s = Math.max(1, Math.round(r / DAY));
  return s === 1 ? "завтра" : `${s} дн.`;
}

/**
 * Слова з фільмів не потрапляють у щоденне повторення, доки їх не потренували хоч раз у своєму серіалі:
 * інакше сотня збережених слів завалила б «На сьогодні».
 */
export const daily = (words) => words.filter((w) => !(w.sessionId === "rezka" && !w.lastReviewAt));
