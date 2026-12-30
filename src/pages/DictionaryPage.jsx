import { SeriesView } from "@/features/rezka/SeriesView";
import { TRAIN_SIZE } from "@/features/trainer/trainer";
import { useState, useMemo } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { useProgram } from "@/features/progress/ProgramProvider";
import { useVocabTopics, groupByTopic, topicName } from "@/features/vocab-topics/topics";
import { Spinner, Button, inputCls, lineClass } from "@/shared/ui";
import { daily, dueWords, inReview } from "@/features/review/srs";
import { navigate } from "@/shared/lib/hashRouter";
import { labelById } from "@/entities/program/model";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export const STATUS = [
  {
    v: "new",
    t: "Нове",
  },
  {
    v: "learning",
    t: "Вчу",
  },
  {
    v: "known",
    t: "Знаю",
  },
];

export let openTopics = new Set();

export let lastView = "topics";

export function DictionaryPage() {
  const { words, ready, setWordStatus, removeWord } = useProgress(),
    { program } = useProgram(),
    s = useVocabTopics(),
    [l, a] = useState(""),
    [o, u] = useState("all"),
    [c, f] = useState(lastView),
    [p, x] = useState(openTopics),
    y = (v) => {
      lastView = v;
      f(v);
    },
    w = (v) =>
      x((C) => {
        const R = new Set(C);
        R.delete(v) || R.add(v);
        return (openTopics = R);
      }),
    k = l.trim().toLowerCase(),
    N = useMemo(
      () =>
        words
          .filter((v) => o === "all" || v.status === o)
          .filter((v) => !k || v.en.toLowerCase().includes(k) || v.ua.toLowerCase().includes(k))
          .sort((v, C) => C.addedAt - v.addedAt),
      [words, k, o],
    ),
    h = useMemo(
      () =>
        groupByTopic(
          N.filter((v) => v.sessionId !== "rezka"),
          s ?? [],
        ),
      [N, s],
    ),
    d = useMemo(() => new Map(groupByTopic(words, s ?? []).map((v) => [v.topic.id, v])), [words, s]);
  if (!ready || s === null) return <Spinner />;
  const m = dueWords(daily(words)).length,
    g = c === "topics" && s.length > 0,
    S = (v) => `min-h-[40px] rounded-lg px-3 text-sm font-semibold ${v ? "bg-ink text-sheet" : "text-muted"}`,
    _ = (v, C) => <WordRow key={v.key} w={v} label={C} onStatus={(R) => (R === "delete" ? removeWord(v.key) : setWordStatus(v.key, R))} />;
  return (
    <div className="mx-auto max-w-[860px] px-4 pb-20 pt-6 sm:px-6">
      <button
        type="button"
        className="text-sm font-semibold text-muted hover:text-ink"
        onClick={() =>
          navigate({
            name: "home",
          })
        }
      >
        ← Головна
      </button>
      <h1 className="mt-2 font-display text-[32px] font-extrabold sm:text-[44px]">Словник</h1>
      <p className="mt-1 text-muted">
        {"Слів: "}
        {words.length}. Вони додаються з уроків і з твоїх серіалів. Відкрий тему, щоб побачити слова або тренувати тільки їх.
      </p>
      {m > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <Button onClick={() => navigate({ name: "train" })}>
            Тренувати {Math.min(m, TRAIN_SIZE)} з {m}
          </Button>
          <button
            type="button"
            className="min-h-[44px] text-sm text-muted underline hover:text-ink"
            onClick={() => navigate({ name: "review" })}
          >
            Швидко картками
          </button>
        </div>
      )}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <input
          className={`${inputCls} sm:w-auto sm:flex-1`}
          placeholder="Пошук англійською чи українською"
          value={l}
          onChange={(v) => a(v.target.value)}
        />
        <div className="flex gap-1 self-start rounded-xl border border-line bg-sheet p-1">
          {[
            {
              v: "all",
              t: "Усі",
            },
            ...STATUS,
          ].map((v) => (
            <button key={v.v} type="button" aria-pressed={o === v.v} onClick={() => u(v.v)} className={S(o === v.v)}>
              {v.t}
            </button>
          ))}
        </div>
        {s.length > 0 && (
          <div className="flex gap-1 self-start rounded-xl border border-line bg-sheet p-1">
            <button type="button" aria-pressed={c === "topics"} onClick={() => y("topics")} className={S(c === "topics")}>
              За темами
            </button>
            <button type="button" aria-pressed={c === "series"} onClick={() => y("series")} className={S(c === "series")}>
              Серіали
            </button>
            <button type="button" aria-pressed={c === "list"} onClick={() => y("list")} className={S(c === "list")}>
              Підряд
            </button>
          </div>
        )}
      </div>
      {c === "series" ? (
        <SeriesView words={N} total={words.filter((v) => v.series).length} searching={!!k || o !== "all"} row={_} />
      ) : N.length === 0 ? (
        <p className="mt-10 text-center text-muted">
          {words.length ? "Нічого не знайдено." : "Поки порожньо — пройди перший урок, і слова з'являться тут."}
        </p>
      ) : g ? (
        <ul className="mt-5 space-y-2">
          {h.map((v) => (
            <TopicSection
              key={v.topic.id}
              t={v}
              all={d.get(v.topic.id) ?? v}
              open={!!k || p.has(v.topic.id)}
              onToggle={() => w(v.topic.id)}
              row={_}
            />
          ))}
        </ul>
      ) : (
        <ul className="mt-5 divide-y divide-line rounded-xl2 border border-line bg-sheet">
          {N.map((v) => _(v, labelById(program, v.sessionId)))}
        </ul>
      )}
    </div>
  );
}

export function TopicSection({ t: e, all, open, onToggle, row }) {
  const { topic } = e,
    a = all.words.length,
    o = all.words.filter((p) => p.status === "known").length,
    u = dueWords(all.words).length,
    c = all.words.filter(inReview).length,
    f = `topic-${topic.id}`;
  return (
    <li className={`${lineClass(topic.block)} overflow-hidden rounded-xl2 bg-sheet`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={f}
        className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span
          className={`grid h-9 min-w-9 shrink-0 place-items-center rounded-full bg-level px-2 font-display font-extrabold leading-none text-sheet ${topic.unit.length > 2 ? "text-[13px]" : "text-[15px]"}`}
          aria-hidden
        >
          {topic.unit || "+"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-snug">{topic.title}</span>
          <span className="block text-sm text-muted">
            {topic.unit ? `Unit ${topic.unit}` : "Тема уроку"}
            {", слів: "}
            {a}
            {o > 0 && `, знаю: ${o}`}
          </span>
        </span>
        {u > 0 && (
          <span
            className="shrink-0 rounded-full bg-level-soft px-2.5 py-0.5 text-sm font-bold tabular-nums text-level"
            title="Чекають повторення"
            aria-label={`Чекають повторення: ${u}`}
          >
            {u}
          </span>
        )}
        <svg
          viewBox="0 0 20 20"
          className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </button>
      {open && (
        <div id={f} className="border-t border-line">
          <div className="px-4 py-3">
            {c > 0 ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Button
                  size="sm"
                  className="min-h-[44px]"
                  aria-label={`Тренувати тему: ${topicName(topic)}`}
                  onClick={() => navigate({ name: "train", topic: topic.id })}
                >
                  {u > 0 ? `Тренувати тему (${Math.min(u, TRAIN_SIZE)}${u > TRAIN_SIZE ? ` з ${u}` : ""})` : "Потренувати ще раз"}
                </Button>
                <button
                  type="button"
                  className="min-h-[44px] text-sm text-muted underline hover:text-ink"
                  onClick={() => navigate({ name: "review", topic: topic.id })}
                >
                  Картками
                </button>
              </div>
            ) : (
              <span className="text-sm font-bold text-ok">Усі слова теми вивчено</span>
            )}
          </div>
          {e.groups.map((p) => (
            <section key={p.title}>
              {(all.groups.length > 1 || p.title !== topic.title) && (
                <h3 className="bg-paper px-4 py-1.5 text-sm font-bold text-muted">{p.title}</h3>
              )}
              <ul className="divide-y divide-line">{p.words.map((x) => row(x))}</ul>
            </section>
          ))}
        </div>
      )}
    </li>
  );
}

export function WordRow({ w, label, onStatus }) {
  return (
    <li className="flex items-start gap-3 p-4">
      <SpeakButton text={w.en} small />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <b className="text-[18px] leading-snug">{w.en}</b>
          {w.level && <span className="rounded-md bg-level-soft px-1.5 py-0.5 text-xs font-bold text-level">{w.level}</span>}
          {w.ipa && <span className="text-xs text-muted">{w.ipa}</span>}
        </div>
        <div className="text-[17px] font-semibold leading-snug text-level">{w.ua}</div>
        {w.heard && <div className="text-xs text-muted">у фільмі: {w.heard}</div>}
        {w.collocation && <div className="mt-1.5 text-sm">{w.collocation}</div>}
        {w.example && <div className="mt-1.5 text-[15px] italic text-muted">{w.example}</div>}
        {w.exampleUa && <div className="text-sm text-muted">{w.exampleUa}</div>}
        {label && <div className="mt-1 text-xs text-muted">{label}</div>}
      </div>
      <select
        aria-label={`Статус: ${w.en}`}
        value={w.status}
        onChange={(r) => onStatus(r.target.value)}
        className="min-h-[40px] shrink-0 rounded-lg border border-line bg-sheet px-2 text-base"
      >
        {STATUS.map((r) => (
          <option key={r.v} value={r.v}>
            {r.t}
          </option>
        ))}
        {w.sessionId === "rezka" && <option value="delete">Видалити</option>}
      </select>
    </li>
  );
}
