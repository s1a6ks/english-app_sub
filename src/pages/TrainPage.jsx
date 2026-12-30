import { useEffect, useMemo, useRef, useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { groupByTopic, topicName, useVocabTopics } from "@/features/vocab-topics/topics";
import { findSeries } from "@/features/rezka/rezka";
import { daily, dueWords, inReview, practice, topicQueue } from "@/features/review/srs";
import { TRAIN_SIZE, advance, buildQueue, buildTarget, checkTyped, gradeFor, makeGap, optionsFor, pieces, writable } from "@/features/trainer/trainer";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";
import { getSpeech } from "@/shared/services/speech";
import { Button, Progress, Spinner, inputCls } from "@/shared/ui";
import { navigate } from "@/shared/lib/hashRouter";

const ASK = {
  intro: "Нове слово", listen: "Послухай. Що це означає?", pickUa: "Що це означає?", pickEn: "Як це англійською?",
  build: "Склади англійською", gap: "Встав пропущене", type: "Напиши англійською",
};

/** Тренування слів: усі на сьогодні, одна тема, серіал або серія. */
export function TrainPage({ topicId }) {
  const { words, ready, updateWord } = useProgress();
  const topics = useVocabTopics();
  const loaded = ready && (!topicId || topics !== null);
  const isSeries = !!topicId?.startsWith("s-");

  const scope = useMemo(() => {
    if (!topicId) return { title: "", words: daily(words) };
    if (isSeries) return findSeries(words, topicId) ?? { title: "", words: [] };
    const t = groupByTopic(words, topics ?? []).find((x) => x.topic.id === topicId);
    return t ? { title: topicName(t.topic), words: t.words } : { title: "", words: [] };
  }, [words, topics, topicId, isSeries]);

  const [queue, setQueue] = useState(null);
  const [total, setTotal] = useState(0);
  const [results, setResults] = useState([]);
  const [turn, setTurn] = useState(0);
  const errors = useRef(new Map());
  const passed = useRef(0);

  const start = () => {
    const pick = (topicId ? topicQueue(scope.words) : dueWords(scope.words)).slice(0, TRAIN_SIZE);
    const canPick = pick.length > 0 && optionsFor(pick[0], words, "ua").length > 1;
    const q = buildQueue(pick, canPick);
    errors.current = new Map(); passed.current = 0;
    setTotal(q.length); setResults([]); setTurn(0); setQueue(q);
  };
  useEffect(() => { if (loaded && queue === null) start(); }, [loaded]);

  if (!loaded || queue === null) return <Spinner />;

  const task = queue[0];
  const word = task && words.find((w) => w.key === task.key);

  const next = (ok) => {
    if (!ok) errors.current.set(task.key, (errors.current.get(task.key) ?? 0) + 1);
    else passed.current++;
    const rest = advance(queue, ok);
    // слово пройшло всі свої вправи — зберігаємо одразу, щоб нічого не втратити, якщо вийти посередині
    if (word && !rest.some((t) => t.key === task.key)) {
      const n = errors.current.get(task.key) ?? 0;
      updateWord(practice(word, gradeFor(n)));
      setResults((r) => [...r, { key: word.key, en: word.en, ua: word.ua, errors: n }]);
    }
    setQueue(rest); setTurn((t) => t + 1);
  };

  const exit = () => navigate({ name: topicId ? "dictionary" : "home" });
  const back = <button type="button" className="min-h-[36px] text-sm font-bold text-muted hover:text-ink" onClick={exit}>← {topicId ? "Словник" : "Головна"}</button>;
  const shell = "mx-auto max-w-[640px] px-4 pb-20 pt-6 sm:px-6";

  if (!task) {
    const due = dueWords(scope.words).length;
    const more = topicId ? scope.words.filter(inReview).length : due;
    return (
      <div className={shell}>
        {back}
        <div className="mt-6 overflow-hidden rounded-xl2 bg-sheet">
          <div className="h-2 bg-level" aria-hidden />
          <div className="p-6 sm:p-8">
            <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-[-0.02em]">{results.length ? "Тренування завершено" : topicId ? "У цій темі все вивчено" : "На сьогодні слів немає"}</h1>
            {scope.title && <p className="mt-2 font-bold">{scope.title}</p>}
            {results.length > 0 && (
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {results.map((r) => (
                  <li key={r.key} className="flex items-baseline justify-between gap-3 py-2.5">
                    <span className="min-w-0"><b>{r.en}</b> <span className="text-muted">— {r.ua}</span></span>
                    <span className={`shrink-0 text-sm font-semibold ${r.errors ? "text-muted" : "text-ok"}`}>{r.errors ? "ще повернеться" : "засвоюється"}</span>
                  </li>
                ))}
              </ul>
            )}
            {due > 0 && <p className="mt-4 text-muted">Ще чекають: {due}.</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {more > 0 && <Button onClick={start}>{due > 0 ? `Ще ${Math.min(due, TRAIN_SIZE)}` : "Пройти ще раз"}</Button>}
              <Button variant="ghost" onClick={exit}>{topicId ? "До словника" : "На головну"}</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (!word) return <Spinner />;
  return (
    <div className={shell}>
      <div className="flex items-center justify-between gap-3">{back}<span className="text-sm text-muted">Слів: {results.length} з {results.length + new Set(queue.map((t) => t.key)).size}</span></div>
      <Progress value={passed.current / Math.max(1, total)} className="mt-3" />
      {scope.title && <div className="mt-3 text-sm text-muted">{scope.title}</div>}
      <Exercise key={turn} task={task} word={word} pool={words} onNext={next} />
    </div>
  );
}

/** Одна вправа: завдання → відповідь → підказка з прикладом → далі. */
function Exercise({ task, word, pool, onNext }) {
  const { kind } = task;
  const gap = useMemo(() => (kind === "gap" ? makeGap(word) : null), []);
  const target = writable(word.en) ?? word.en;
  const [state, setState] = useState("ask"); // ask | ok | typo | wrong
  const go = useRef(() => {});
  const answered = state !== "ask";
  const ok = state !== "wrong";
  go.current = () => onNext(ok);

  useEffect(() => {
    if (!answered) return;
    const onKey = (e) => { if (e.key === "Enter") { e.preventDefault(); go.current(); } };
    // відпускаємо ту саму подію Enter, якою надіслали відповідь
    const t = setTimeout(() => window.addEventListener("keydown", onKey), 50);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
  }, [answered]);

  const done = (r) => setState(r === true ? "ok" : r === false ? "wrong" : r);

  if (kind === "intro")
    return (
      <>
        <Panel ask={ASK.intro}>
          <WordFull word={word} big />
        </Panel>
        <Button autoFocus className="mt-5 w-full" onClick={() => onNext(true)}>Далі</Button>
      </>
    );

  return (
    <>
      <Panel ask={ASK[kind]}>
        {kind === "listen" && <Listen word={word} />}
        {kind === "pickUa" && <Prompt right={<SpeakButton text={target} small />}>{word.en}</Prompt>}
        {(kind === "pickEn" || kind === "build" || kind === "type") && <Prompt>{word.ua}</Prompt>}
        {kind === "gap" && gap && (
          <>
            <p className="mt-3 text-[22px] font-semibold leading-snug">{gap.before}<span className="mx-0.5 inline-block min-w-[3.5em] border-b-[3px] border-level text-center text-level">{answered ? gap.answer : "\u00a0"}</span>{gap.after}</p>
            <p className="mt-2 text-muted">{word.exampleUa || word.ua}</p>
          </>
        )}
        <div className="mt-5">
          {(kind === "listen" || kind === "pickUa") && <Pick word={word} pool={pool} side="ua" answered={answered} onDone={done} />}
          {kind === "pickEn" && <Pick word={word} pool={pool} side="en" answered={answered} onDone={done} />}
          {kind === "build" && <Build en={buildTarget(word.en)} answered={answered} onDone={done} />}
          {kind === "gap" && gap && <Type first={gap.answer[0]} answers={[gap.answer, target]} answered={answered} onDone={done} />}
          {kind === "type" && <Type first={target[0]} answers={[word.en, target]} answered={answered} onDone={done} />}
        </div>
      </Panel>
      {answered ? (
        <div className={`mt-4 rounded-xl2 p-5 ${ok ? "bg-ok/10" : "bg-bad/10"}`} role="status">
          <div className={`font-bold ${ok ? "text-ok" : "text-bad"}`}>{state === "typo" ? "Зараховано, але є описка" : ok ? "Правильно" : "Ще ні. Слово повернеться за кілька кроків"}</div>
          <WordFull word={word} />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={() => go.current()}>Далі</Button>
            {!ok && (kind === "gap" || kind === "type") && <button type="button" className="min-h-[44px] text-sm text-muted underline hover:text-ink" onClick={() => onNext(true)}>У мене теж правильно</button>}
          </div>
        </div>
      ) : (
        <button type="button" className="mt-4 min-h-[44px] text-sm text-muted underline hover:text-ink" onClick={() => done(false)}>Не знаю, покажи</button>
      )}
    </>
  );
}

const Panel = ({ ask, children }) => (
  <div className="mt-5 rounded-xl2 bg-sheet p-5 sm:p-8"><div className="text-sm font-bold text-level">{ask}</div>{children}</div>
);

const Prompt = ({ children, right }) => (
  <div className="mt-3 flex items-start gap-3"><h1 className="min-w-0 flex-1 font-display text-[30px] font-extrabold leading-[1.12] tracking-[-0.02em] sm:text-[38px]">{children}</h1>{right}</div>
);

function WordFull({ word, big }) {
  return (
    <div className={big ? "mt-3" : "mt-2"}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className={big ? "font-display text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em]" : "text-[19px] font-bold"}>{word.en}</div>
          {(word.level || word.ipa) && <div className="text-sm text-muted">{[word.level, word.ipa].filter(Boolean).join(", ")}</div>}
          <div className={big ? "mt-2 text-[20px]" : "text-[16px]"}>{word.ua}</div>
        </div>
        <SpeakButton text={writable(word.en) ?? word.en} small />
      </div>
      {word.collocation && <div className="mt-2 text-level">{word.collocation}</div>}
      {word.example && <div className="mt-2 italic">{word.example}</div>}
      {word.exampleUa && <div className="text-sm text-muted">{word.exampleUa}</div>}
      {big && word.meaning && <p className="mt-3 text-sm text-muted">{word.meaning}</p>}
    </div>
  );
}

/** Звук запускається сам; якщо браузер не дозволив, лишається велика кнопка. */
function Listen({ word }) {
  const text = writable(word.en) ?? word.en;
  const [mute, setMute] = useState(false);
  useEffect(() => {
    let on = true;
    getSpeech().then((s) => { if (!on) return; if (!s) setMute(true); else Promise.resolve(s.speak([{ text }], {})).catch(() => {}); });
    return () => { on = false; };
  }, []);
  return <div className="mt-4">{mute ? <Prompt>{word.en}</Prompt> : <SpeakButton text={text} label="Послухати ще" />}</div>;
}

function Pick({ word, pool, side, answered, onDone }) {
  const options = useMemo(() => optionsFor(word, pool, side), []);
  const [chosen, setChosen] = useState(null);
  const right = word[side];
  const choose = (o) => { if (answered) return; setChosen(o); onDone(o === right); };
  useEffect(() => {
    if (answered) return;
    const onKey = (e) => { const o = options[Number(e.key) - 1]; if (o) choose(o); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => (
        <button key={o} type="button" disabled={answered} onClick={() => choose(o)}
          className={`min-h-[52px] rounded-xl border px-4 py-2.5 text-left text-[16px] font-semibold leading-snug transition-colors ${!answered ? "border-line hover:border-level" : o === right ? "border-ok bg-ok/10 text-ok" : o === chosen ? "border-bad bg-bad/10 text-bad" : "border-line opacity-50"}`}>{o}</button>
      ))}
    </div>
  );
}

function Build({ en, answered, onDone }) {
  const parts = useMemo(() => pieces(en), []);
  const [used, setUsed] = useState([]);
  const phrase = en.includes(" ");
  const add = (i) => {
    if (answered || used.includes(i)) return;
    const n = [...used, i]; setUsed(n);
    if (n.length === parts.length) onDone(n.map((k) => parts[k]).join(phrase ? " " : "") === en);
  };
  const tile = "min-h-[46px] min-w-[42px] rounded-lg border px-3 text-[19px] font-bold";
  return (
    <>
      <div className={`flex min-h-[58px] flex-wrap items-center ${phrase ? "gap-2" : "gap-1"} rounded-xl bg-paper p-1.5`} aria-label="Твоя відповідь">
        {used.map((i, at) => <button key={i} type="button" disabled={answered} onClick={() => setUsed(used.filter((_, k) => k !== at))} className={`${tile} border-level bg-sheet`}>{parts[i]}</button>)}
        {!used.length && <span className="px-2 text-sm text-muted">Натискай {phrase ? "слова" : "літери"} по черзі</span>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {parts.map((p, i) => <button key={i} type="button" disabled={answered || used.includes(i)} onClick={() => add(i)} className={`${tile} border-line bg-sheet hover:border-level disabled:opacity-25`}>{p}</button>)}
      </div>
    </>
  );
}

function Type({ first, answers, answered, onDone }) {
  const [v, setV] = useState("");
  const [hint, setHint] = useState(false);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!answered && v.trim()) onDone(checkTyped(v, answers)); }}>
      <input autoFocus value={v} readOnly={answered} onChange={(e) => setV(e.target.value)} aria-label="Твоя відповідь" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
        placeholder={hint ? `${first}…` : "Англійською"} className={`${inputCls} text-[19px]`} />
      {!answered && (
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={!v.trim()}>Перевірити</Button>
          {!hint && <button type="button" className="min-h-[44px] text-sm text-muted underline hover:text-ink" onClick={() => setHint(true)}>Перша літера</button>}
        </div>
      )}
    </form>
  );
}
