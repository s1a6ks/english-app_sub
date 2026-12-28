import { TRAIN_SIZE } from "@/features/trainer/trainer";
import { useState, useEffect } from "react";
import { findSession, nextGrammar, sessionTitle, sessionLabel } from "@/entities/program/model";
import { useProgram } from "@/features/progress/ProgramProvider";
import { useProgress } from "@/features/progress/ProgressProvider";
import { Spinner, Button, lineClass, Roundel } from "@/shared/ui";
import { daily, dueWords, dueTomorrow } from "@/features/review/srs";
import { drillQueue } from "@/features/drill/drill";
import { navigate } from "@/shared/lib/hashRouter";
import { loadLesson } from "@/entities/lesson/model";

export function nextStop(e, t) {
  const n = Object.values(t)
    .filter((s) => s.status === "in_progress" && Object.keys(s.parts).length > 0)
    .sort((s, l) => l.updatedAt - s.updatedAt)[0];
  if (n) {
    const s = findSession(e, n.sessionId);
    if (s)
      return {
        ...s,
        started: true,
      };
  }
  const r = new Set(e.availableLessons);
  for (const s of e.levels) {
    const l = s.sessions.find((a) => {
      var o;
      return ((o = t[a.id]) == null ? undefined : o.status) !== "done" && r.has(a.id);
    });
    if (l)
      return {
        level: s,
        session: l,
        started: false,
      };
  }
  return null;
}

export function HomePage() {
  const { program, error } = useProgram(),
    { sessions, words, mistakes, ready } = useProgress();
  if (error) return <p className="p-8 text-bad">{error}</p>;
  if (!program || !ready) return <Spinner />;
  const a = (c) => {
      var f;
      return ((f = sessions[c]) == null ? undefined : f.status) === "done";
    },
    o = nextStop(program, sessions),
    u = o ? o.level.blocks.find((c) => c.n === o.session.block) : undefined;
  return (
    <Home
      program={program}
      next={o}
      block={u}
      isDone={a}
      words={words.length}
      open={mistakes.filter((c) => !c.resolved).length}
      today={<Today words={words} mistakes={mistakes} />}
    />
  );
}

export function Today({ words, mistakes }) {
  const n = dueWords(daily(words)).length,
    r = dueTomorrow(daily(words)),
    s = drillQueue(mistakes).length,
    l = mistakes.filter((o) => !o.resolved).length,
    a = "flex flex-col rounded-xl2 bg-sheet p-5 text-left";
  return (
    <>
      <h2 className="mt-9 font-display text-[22px] font-extrabold tracking-[-0.01em]">На сьогодні</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className={a}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-bold">Закріпити слова</span>
            <span className="font-display text-[28px] font-extrabold leading-none tabular-nums">{n}</span>
          </div>
          <p className="mt-1 flex-1 text-sm text-muted">
            {n > 0
              ? "Кілька вправ на кожне слово: вибрати, скласти, вставити в речення, написати. Слова повертаються, поки не запам'ятаються."
              : words.length
                ? `На сьогодні все. Завтра: ${r}.`
                : "Слова з'являться після першого заняття."}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
            <Button variant={n > 0 ? "primary" : "ghost"} disabled={n === 0} onClick={() => navigate({ name: "train" })}>
              {n > 0 ? `Тренувати ${Math.min(n, TRAIN_SIZE)}` : "Готово"}
            </Button>
            {n > 0 && (
              <button
                type="button"
                className="min-h-[44px] text-sm text-muted underline hover:text-ink"
                onClick={() => navigate({ name: "review" })}
              >
                Швидко картками
              </button>
            )}
          </div>
        </div>
        <div className={a}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-bold">Потренувати помилки</span>
            <span className="font-display text-[28px] font-extrabold leading-none tabular-nums">{l}</span>
          </div>
          <p className="mt-1 flex-1 text-sm text-muted">
            {l > 0 ? "Виправ кожну двічі поспіль — і вона закриється." : "Відкритих помилок немає. Вони з'являтимуться з вправ."}
          </p>
          <Button
            className="mt-4 self-start"
            variant={s > 0 ? "soft" : "ghost"}
            disabled={s === 0}
            onClick={() =>
              navigate({
                name: "drill",
              })
            }
          >
            {s > 0 ? `Тренувати ${s}` : "Готово"}
          </Button>
        </div>
      </div>
    </>
  );
}

export function Home({ program, next, block, isDone, words, open, today }) {
  const [o, u] = useState(null);
  useEffect(() => {
    u(null);
    next &&
      loadLesson(next.session.id)
        .then((f) => u(f.title))
        .catch(() => u(null));
  }, [next == null ? undefined : next.session.id]);
  const c = next && next.session.type !== "Граматика" ? nextGrammar(program, isDone) : null;
  return (
    <div className="mx-auto max-w-[1000px] px-4 pb-20 pt-6 sm:px-6">
      {next && (
        <section data-level={next.level.id} className={`${lineClass(next.session.block)} overflow-hidden rounded-xl2 bg-sheet`}>
          <div className="h-2 bg-level" aria-hidden />
          <div className="p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <Roundel n={next.session.block} size="lg" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-level">{next.started ? "Ти зупинився тут" : "Наступна станція"}</div>
                <div className="truncate text-sm text-muted">
                  {next.level.id}
                  {", "}
                  {next.session.block === 99 ? "фінал" : `етап ${next.session.block}`}
                  {block ? `: ${block.name}` : ""}
                </div>
              </div>
            </div>
            <h1
              className="mt-4 font-display text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[44px]"
              style={{
                textWrap: "balance",
              }}
            >
              {o ?? sessionTitle(next.session)}
            </h1>
            <p className="mt-1 text-muted">
              {sessionLabel(next.session, next.level)}
              {next.session.parts
                ? `: ${next.session.parts.join(", ")}`
                : next.session.grammarUnit
                  ? `, Units ${next.session.grammarUnit}`
                  : ""}
            </p>
            <Button
              className="mt-5 min-w-[180px]"
              onClick={() =>
                navigate({
                  name: "lesson",
                  sessionId: next.session.id,
                })
              }
            >
              {next.started ? "Продовжити" : "Поїхали"}
            </Button>
            {c && (
              <button
                type="button"
                className="mt-3 block min-h-[44px] text-left text-sm text-muted underline hover:text-ink"
                onClick={() =>
                  navigate({
                    name: "lesson",
                    sessionId: c.id,
                  })
                }
              >
                {"Або одразу наступна граматика: "}
                {c.grammarTopic}
              </button>
            )}
          </div>
        </section>
      )}
      {today}
      <h2 className="mt-9 font-display text-[22px] font-extrabold tracking-[-0.01em]">Твої схеми</h2>
      <div className="mt-3 space-y-3">
        {program.levels.map((f) => {
          const p = f.sessions.length,
            x = f.sessions.filter((y) => isDone(y.id)).length;
          return (
            <button
              key={f.id}
              type="button"
              data-level={f.id}
              onClick={() =>
                navigate({
                  name: "level",
                  level: f.id,
                })
              }
              className="block w-full rounded-xl2 bg-sheet p-5 text-left transition-colors hover:bg-sheet/70 sm:p-6"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-[26px] font-extrabold tracking-[-0.02em]">
                  {f.id} <span className="text-[17px] font-bold text-muted">{f.title}</span>
                </span>
                <span className="whitespace-nowrap text-sm tabular-nums text-muted">
                  {x}
                  {" з "}
                  {p}
                </span>
              </div>
              <div className="mt-4 flex gap-[3px]" aria-hidden>
                {f.blocks.map((y) => {
                  const w = f.sessions.filter((N) => N.block === y.n),
                    k = w.filter((N) => isDone(N.id)).length;
                  return (
                    <div
                      key={y.n}
                      className={`${lineClass(y.n)} relative h-3 overflow-hidden rounded-full bg-level/20`}
                      style={{
                        flexGrow: Math.max(w.length, 1),
                        flexBasis: 0,
                      }}
                    >
                      <div
                        className="h-full rounded-full bg-level"
                        style={{
                          width: `${w.length ? (k / w.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 text-sm text-muted">
                {f.blocks.filter((y) => y.n > 0 && y.n < 99).length} {f.id === "A2" ? "етапів" : "ліній"}
                {", "}
                {p}
                {" станцій"}
              </div>
            </button>
          );
        })}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            navigate({
              name: "dictionary",
            })
          }
          className="rounded-xl2 bg-sheet p-5 text-left transition-colors hover:bg-sheet/70"
        >
          <div className="font-display text-[34px] font-extrabold leading-none tabular-nums">{words}</div>
          <div className="mt-2 font-bold">Словник</div>
          <div className="text-sm text-muted">Слова з усіх пройдених станцій</div>
        </button>
        <button
          type="button"
          onClick={() =>
            navigate({
              name: "mistakes",
            })
          }
          className="rounded-xl2 bg-sheet p-5 text-left transition-colors hover:bg-sheet/70"
        >
          <div className="font-display text-[34px] font-extrabold leading-none tabular-nums">{open}</div>
          <div className="mt-2 font-bold">Журнал помилок</div>
          <div className="text-sm text-muted">Що ще треба виправити</div>
        </button>
      </div>
    </div>
  );
}
