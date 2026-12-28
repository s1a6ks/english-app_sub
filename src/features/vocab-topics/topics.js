import { useState, useEffect } from "react";
import { z } from "zod";
import { wordKey } from "@/shared/lib/text";

export const VocabTopic = z.object({
  id: z.string(),
  unit: z.string(),
  title: z.string(),
  block: z.number(),
  sessions: z.array(z.string()),
  groups: z.array(
    z.object({
      title: z.string(),
      words: z.array(z.string()),
    }),
  ),
});

export const OTHER = {
  id: "other",
  unit: "",
  title: "Інші слова",
  block: 0,
  sessions: [],
  groups: [],
};

export function groupByTopic(e, t) {
  const n = t.map((l) => new Map(l.groups.flatMap((a, o) => a.words.map((u) => [wordKey(u), o])))),
    r = new Map();
  for (const l of e) {
    const a = t.map((c, f) => f).filter((c) => t[c].sessions.includes(l.sessionId)),
      o = a.find((c) => n[c].has(l.key)) ?? a[a.length - 1] ?? -1,
      u = o >= 0 ? (n[o].get(l.key) ?? t[o].groups.length) : 0;
    r.set(o, [
      ...(r.get(o) ?? []),
      {
        w: l,
        gi: u,
      },
    ]);
  }
  return [...t.keys(), -1]
    .filter((l) => r.has(l))
    .map((l) => {
      const a = t[l] ?? OTHER,
        o = r.get(l),
        u = [...a.groups.map((c) => c.title), "Інше"]
          .map((c, f) => ({
            title: c,
            words: o.filter((p) => (l < 0 ? a.groups.length : p.gi) === f).map((p) => p.w),
          }))
          .filter((c) => c.words.length);
      return {
        topic: a,
        words: u.flatMap((c) => c.words),
        groups: u,
      };
    });
}

export const topicName = (e) => (e.unit ? `Unit ${e.unit}. ${e.title}` : e.title);

export let topicsCache = null;

export const loadTopics = () =>
  topicsCache ??
  (topicsCache = fetch("./content/vocab-topics.json")
    .then((e) => {
      if (!e.ok) throw new Error(String(e.status));
      return e.json();
    })
    .then(
      (e) =>
        z
          .object({
            topics: z.array(VocabTopic),
          })
          .parse(e).topics,
    )
    .catch((e) => {
      throw ((topicsCache = null), e);
    }));

export function useVocabTopics() {
  const [e, t] = useState(null);
  useEffect(() => {
    let n = true;
    loadTopics().then(
      (r) => n && t(r),
      () => n && t([]),
    );
    return () => {
      n = false;
    };
  }, []);
  return e;
}
