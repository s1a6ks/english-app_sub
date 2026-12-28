import { createContext, useState, useEffect, useCallback, useMemo, useContext, useRef } from "react";
import { createRepository } from "@/shared/data/createRepository";
import { mergeImport } from "@/features/rezka/rezka";
import { wordKey, uid } from "@/shared/lib/text";

export const ProgressCtx = createContext(null);

export function ProgressProvider({ children }) {
  const [t, n] = useState(null),
    [r, s] = useState({}),
    [l, a] = useState([]),
    [o, u] = useState([]),
    [c, f] = useState(false),
    [p, x] = useState(null);
  useEffect(() => {
    let v = true;
    (async () => {
      const C = await createRepository();
      try {
        const [R, $, I] = await Promise.all([C.listSessions(), C.listWords(), C.listMistakes()]);
        if (!v) return;
        s(Object.fromEntries(R.map((D) => [D.sessionId, D])));
        a($);
        u(I);
      } catch {
        v && x("Не вдалося завантажити прогрес. Перевір з'єднання.");
      }
      v && (n(C), f(true));
    })();
    return () => {
      v = false;
    };
  }, []);
  const y = useCallback((v) => {
      v == null || v.then(() => x(null)).catch(() => x("Зміни не збереглися. Спробуй ще раз пізніше."));
    }, []),
    w = useCallback(
      (v) => {
        s((C) => ({
          ...C,
          [v.sessionId]: v,
        }));
        y(t?.saveSession(v));
      },
      [t, y],
    ),
    k = useCallback(
      (v, C, R = "new") => {
        a(($) => {
          const I = new Map($.map((Q) => [Q.key, Q])),
            D = [];
          for (const Q of v) {
            const Ie = wordKey(Q.en),
              je = I.get(Ie);
            if (je) {
              if ((!je.example && Q.example) || (!je.collocation && Q.collocation) || je.sessionId === "rezka") {
                const Pe = {
                  ...je,
                  // слово вже було з фільму — тепер воно належить і темі уроку
                  sessionId: je.sessionId === "rezka" ? C : je.sessionId,
                  en: Q.en.length > je.en.length ? Q.en : je.en,
                  collocation: je.collocation ?? Q.collocation,
                  example: je.example ?? Q.example,
                  exampleUa: je.exampleUa ?? Q.exampleUa,
                };
                I.set(Ie, Pe);
                D.push(Pe);
              }
            } else {
              const Pe = {
                key: Ie,
                en: Q.en,
                ua: Q.ua,
                collocation: Q.collocation,
                example: Q.example,
                exampleUa: Q.exampleUa,
                sessionId: C,
                status: R,
                addedAt: Date.now(),
              };
              I.set(Ie, Pe);
              D.push(Pe);
            }
          }
          D.forEach((Q) => y(t?.saveWord(Q)));
          return Array.from(I.values());
        });
      },
      [t, y],
    ),
    current = useRef(l),
    /** Імпорт слів із фільмів. Записує в базу невеликими порціями; повертає, скільки слів нові. */
    importWords = useCallback(
      (list) => {
        const { changed, added } = mergeImport(current.current, list);
        if (!changed.length) return 0;
        const byKey = new Map(current.current.map((x) => [x.key, x]));
        changed.forEach((x) => byKey.set(x.key, x));
        current.current = [...byKey.values()];
        a(current.current);
        y(
          (async () => {
            for (let i = 0; i < changed.length; i += 5) await Promise.all(changed.slice(i, i + 5).map((x) => t?.saveWord(x)));
          })(),
        );
        return added;
      },
      [t, y],
    ),
    /** Прибирає кілька слів разом. */
    removeWords = useCallback(
      (keys) => {
        if (!keys.length) return;
        const gone = new Set(keys);
        current.current = current.current.filter((x) => !gone.has(x.key));
        a(current.current);
        y(
          (async () => {
            for (let i = 0; i < keys.length; i += 5) await Promise.all(keys.slice(i, i + 5).map((k) => t?.deleteWord(k)));
          })(),
        );
      },
      [t, y],
    ),
    N = useCallback(
      (v, C) => {
        a((R) =>
          R.map(($) => {
            if ($.key !== v) return $;
            const I = {
              ...$,
              status: C,
            };
            y(t?.saveWord(I));
            return I;
          }),
        );
      },
      [t, y],
    ),
    h = useCallback(
      (v) => {
        a((C) => C.map((R) => (R.key === v.key ? v : R)));
        y(t?.saveWord(v));
      },
      [t, y],
    ),
    d = useCallback(
      (v) => {
        a((C) => C.filter((R) => R.key !== v));
        y(t?.deleteWord(v));
      },
      [t, y],
    ),
    m = useCallback(
      (v) => {
        const C = v.map((R) => ({
          ...R,
          id: uid(),
          createdAt: Date.now(),
          resolved: false,
        }));
        u((R) => [...C, ...R]);
        C.forEach((R) => y(t?.saveMistake(R)));
      },
      [t, y],
    ),
    g = useCallback(
      (v) => {
        u((C) => C.map((R) => (R.id === v.id ? v : R)));
        y(t?.saveMistake(v));
      },
      [t, y],
    ),
    S = useCallback(
      (v) => {
        u((C) => C.filter((R) => R.id !== v));
        y(t?.deleteMistake(v));
      },
      [t, y],
    ),
    _ = useMemo(
      () => ({
        ready: c,
        storage: t?.kind ?? null,
        sessions: r,
        words: l,
        mistakes: o,
        saveError: p,
        saveSession: w,
        addWords: k,
        importWords,
        removeWords,
        setWordStatus: N,
        updateWord: h,
        removeWord: d,
        addMistakes: m,
        updateMistake: g,
        removeMistake: S,
      }),
      [c, t, r, l, o, p, w, k, N, h, d, m, g, S],
    );
  current.current = l;
  return <ProgressCtx.Provider value={_}>{children}</ProgressCtx.Provider>;
}

export function useProgress() {
  const e = useContext(ProgressCtx);
  if (!e) throw new Error("useProgress поза ProgressProvider");
  return e;
}
