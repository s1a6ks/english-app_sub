import { useMemo, useState, useRef, useEffect } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { useVocabTopics, groupByTopic, topicName } from "@/features/vocab-topics/topics";
import { daily, topicQueue, dueWords, SESSION_SIZE, practice, dueTomorrow, inReview, direction, nextLabel } from "@/features/review/srs";
import { Spinner, Button, Progress } from "@/shared/ui";
import { navigate } from "@/shared/lib/hashRouter";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export const GRADES = [
  {
    r: "again",
    t: "Не згадав",
    key: "1",
    cls: "border border-bad/40 bg-sheet text-bad hover:bg-bad/10",
  },
  {
    r: "hard",
    t: "Важко",
    key: "2",
    cls: "border border-line bg-sheet text-ink hover:bg-paper",
  },
  {
    r: "good",
    t: "Згадав",
    key: "3",
    cls: "bg-level text-sheet hover:bg-level/90",
  },
];

export function ReviewPage({ topicId }) {
  const { words, ready, updateWord } = useProgress(),
    s = useVocabTopics(),
    l = ready && (!topicId || s !== null),
    a = useMemo(() => (topicId && s ? groupByTopic(words, s).find(($) => $.topic.id === topicId) : undefined), [words, s, topicId]),
    o = useMemo(() => (topicId ? (a?.words ?? []) : daily(words)), [topicId, a, words]),
    [u, c] = useState(null),
    [f, p] = useState(0),
    [x, y] = useState(false),
    [w, k] = useState({
      seen: new Set(),
      firstTry: 0,
    }),
    N = useRef(new Set()),
    h = useMemo(() => new Map(o.map(($) => [$.key, $])), [o]),
    d = () => {
      c((topicId ? topicQueue(o) : dueWords(o)).slice(0, SESSION_SIZE).map(($) => $.key));
      p(0);
      y(false);
      k({
        seen: new Set(),
        firstTry: 0,
      });
      N.current = new Set();
    };
  useEffect(() => {
    l && u === null && d();
  }, [l]);
  const m = u?.[f],
    g = m ? h.get(m) : undefined,
    S = ($) => {
      if (!g || !u) return;
      updateWord(practice(g, $));
      const I = !w.seen.has(g.key);
      k((D) => ({
        seen: new Set(D.seen).add(g.key),
        firstTry: D.firstTry + (I && $ !== "again" ? 1 : 0),
      }));
      $ === "again" && (N.current.add(g.key), c([...u, g.key]));
      p((D) => D + 1);
      y(false);
    };
  if (
    (useEffect(() => {
      const $ = (I) => {
        if (!g) return;
        if (!x && (I.key === " " || I.key === "Enter")) {
          I.preventDefault();
          y(true);
          return;
        }
        const D = GRADES.find((Q) => Q.key === I.key);
        x && D && S(D.r);
      };
      window.addEventListener("keydown", $);
      return () => window.removeEventListener("keydown", $);
    }),
    !l || u === null)
  )
    return <Spinner />;
  const _ = u.length,
    v = (
      <button
        type="button"
        className="text-sm font-bold text-muted hover:text-ink"
        onClick={() =>
          navigate({
            name: topicId ? "dictionary" : "home",
          })
        }
      >
        {"← "}
        {topicId ? "Словник" : "Головна"}
      </button>
    );
  if (!g) {
    const $ = dueWords(o).length,
      I = dueTomorrow(o),
      D = o.filter(inReview).length;
    return (
      <div className="mx-auto max-w-[640px] px-4 pb-20 pt-6 sm:px-6">
        {v}
        <div className="mt-6 overflow-hidden rounded-xl2 bg-sheet">
          <div className="h-2 bg-level" aria-hidden />
          <div className="p-6 sm:p-8">
            <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-[-0.02em]">
              {_ === 0 ? (topicId ? "У цій темі все вивчено" : "На сьогодні повторювати нічого") : "Повторення завершено"}
            </h1>
            {a && <p className="mt-2 font-bold">{topicName(a.topic)}</p>}
            {_ > 0 && (
              <p className="mt-2 text-muted">
                {"Слів: "}
                {w.seen.size}
                {". З першої спроби: "}
                {w.firstTry}
                {". "}
                {N.current.size > 0 && "Забуті повернуться за кілька хвилин, а потім завтра."}
              </p>
            )}
            <p className="mt-2 text-muted">
              {$ > 0
                ? `Ще до повторення: ${$}.`
                : I > 0
                  ? `Завтра чекає ${I} сл.`
                  : topicId
                    ? "На сьогодні в цій темі все."
                    : "Нові слова з'являться після наступного заняття."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {$ > 0 ? (
                <Button onClick={d}>
                  {"Ще "}
                  {Math.min($, SESSION_SIZE)}
                </Button>
              ) : (
                topicId &&
                D > 0 && (
                  <Button variant="soft" onClick={d}>
                    Пройти тему ще раз
                  </Button>
                )
              )}
              <Button
                variant="ghost"
                onClick={() =>
                  navigate({
                    name: topicId ? "dictionary" : "home",
                  })
                }
              >
                {topicId ? "До словника" : "На головну"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  const C = direction(g),
    R = C === "en-ua" ? g.en : g.ua;
  return (
    <div className="mx-auto max-w-[640px] px-4 pb-20 pt-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        {v}
        <span className="text-sm tabular-nums text-muted">
          {Math.min(f + 1, _)}
          {" / "}
          {_}
        </span>
      </div>
      <Progress value={f / _} className="mt-3" />
      {a && <div className="mt-3 text-sm text-muted">{topicName(a.topic)}</div>}
      <div className="mt-6 overflow-hidden rounded-xl2 bg-sheet">
        <div className="p-6 sm:p-8">
          <div className="text-sm font-bold text-level">{C === "en-ua" ? "Що це означає?" : "Як це англійською?"}</div>
          <div className="mt-3 flex items-start gap-3">
            <h1 className="min-w-0 flex-1 font-display text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[42px]">{R}</h1>
            {C === "en-ua" && <SpeakButton text={g.en} small />}
          </div>
          {C === "ua-en" && g.collocation && !x && (
            <p className="mt-2 text-muted">
              {"Підказка: "}
              {g.collocation.replace(new RegExp(g.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "…")}
            </p>
          )}
          {x && (
            <div className="mt-5 border-t border-line pt-5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1 text-[22px] font-bold leading-snug">{C === "en-ua" ? g.ua : g.en}</div>
                {C === "ua-en" && <SpeakButton text={g.en} small />}
              </div>
              {g.collocation && <div className="mt-2 text-level">{g.collocation}</div>}
              {g.example && <div className="mt-3 text-[17px] italic">{g.example}</div>}
              {g.exampleUa && <div className="text-sm text-muted">{g.exampleUa}</div>}
            </div>
          )}
        </div>
      </div>
      {x ? (
        <div className="mt-5 grid grid-cols-3 gap-2">
          {GRADES.map(($) => (
            <button
              key={$.r}
              type="button"
              onClick={() => S($.r)}
              className={`flex min-h-[60px] flex-col items-center justify-center rounded-lg px-2 font-bold transition-colors ${$.cls}`}
            >
              <span className="text-[15px]">{$.t}</span>
              <span className="text-xs font-semibold opacity-75">{nextLabel(g, $.r)}</span>
            </button>
          ))}
        </div>
      ) : (
        <Button className="mt-5 w-full" onClick={() => y(true)}>
          Показати
        </Button>
      )}
      <p className="mt-4 hidden text-center text-xs text-muted sm:block">Клавіші: пробіл — показати, 1 / 2 / 3 — оцінка</p>
    </div>
  );
}
