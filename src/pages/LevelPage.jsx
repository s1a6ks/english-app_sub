import { useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { navigate } from "@/shared/lib/hashRouter";
import { sessionTitle, sessionLabel, stageGroups } from "@/entities/program/model";
import { Pill, Spinner, lineClass, Roundel } from "@/shared/ui";
import { useProgram } from "@/features/progress/ProgramProvider";

export const ASSESS = {
  good: {
    t: "Добре",
    tone: "ok",
  },
  consolidate: {
    t: "Закріпити",
    tone: "level",
  },
  redo: {
    t: "Повторити",
    tone: "bad",
  },
};

export function Station({ s: e, level, available, last, here }) {
  const { sessions } = useProgress(),
    a = sessions[e.id],
    o = a?.status === "done",
    u = e.type === "Блок-перевірка" || e.type === "Перевірка" || e.type === "Фінал",
    c = here
      ? "rounded-full h-[26px] w-[26px] border-[6px] border-level bg-sheet"
      : u
        ? `rounded-[6px] h-[22px] w-[22px] border-[4px] border-ink ${o ? "bg-ink" : "bg-sheet"}`
        : o
          ? "rounded-full h-[18px] w-[18px] bg-level"
          : "rounded-full h-[18px] w-[18px] border-[4px] border-level bg-sheet";
  return (
    <li className="relative grid grid-cols-[44px_minmax(0,1fr)]">
      {!last && <span className={`absolute left-[19px] top-6 h-full w-[6px] ${o ? "bg-level" : "bg-level/35"}`} aria-hidden />}
      <span className="relative z-[1] flex justify-center pt-3.5">
        <span className={`block ${c}`} aria-hidden />
      </span>
      <button
        type="button"
        disabled={!available}
        onClick={() =>
          navigate({
            name: "lesson",
            sessionId: e.id,
          })
        }
        className={`mb-1 rounded-lg px-3 py-3 text-left transition-colors hover:bg-paper disabled:cursor-default disabled:opacity-60 disabled:hover:bg-transparent ${here ? "bg-level-soft hover:bg-level-soft" : ""}`}
      >
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={`text-[15px] ${here ? "font-extrabold" : "font-bold"}`}>{sessionTitle(e)}</span>
          {here && <span className="text-xs font-bold text-level">ти тут</span>}
          {a?.assessment && <Pill tone={ASSESS[a.assessment].tone}>{ASSESS[a.assessment].t}</Pill>}
        </span>
        <span className="mt-0.5 block text-sm text-muted">
          {e.parts ? (
            `${e.parts.join(", ")}. ~${e.minutes} хв`
          ) : e.type === "Слова" ? (
            `${e.vocabUnit ? `Unit ${e.vocabUnit}, ` : ""}~${e.minutes} хв`
          ) : e.type === "Перевірка" ? (
            `~${e.minutes} хв`
          ) : (
            <>
              {sessionLabel(e, level)}
              {e.type === "Блок-перевірка" && " · перевірка блоку"}
              {e.type === "Консолідація" && " · повторення"}
              {e.type !== "Writing" && e.vocabTopic && e.vocabTopic.length < 60 ? ` · ${e.vocabTopic}` : ""}
            </>
          )}
        </span>
      </button>
    </li>
  );
}

export function LevelPage({ level }) {
  var x, y;
  const { program } = useProgram(),
    { sessions, ready } = useProgress(),
    [s, l] = useState(null);
  if (!program || !ready) return <Spinner />;
  const a = program.levels.find((w) => w.id === level);
  if (!a) return <p className="p-8">Рівень не знайдено</p>;
  const o = new Set(program.availableLessons),
    u =
      (x = a.sessions.find((w) => {
        var k;
        return ((k = sessions[w.id]) == null ? undefined : k.status) !== "done" && o.has(w.id);
      })) == null
        ? undefined
        : x.id,
    c = ((y = a.sessions.find((w) => w.id === u)) == null ? undefined : y.block) ?? null,
    f = s ?? c,
    p = a.sessions.filter((w) => {
      var k;
      return ((k = sessions[w.id]) == null ? undefined : k.status) === "done";
    }).length;
  return (
    <div data-level={a.id} className="mx-auto max-w-[860px] px-4 pb-20 pt-6 sm:px-6">
      <button
        type="button"
        className="text-sm font-bold text-muted hover:text-ink"
        onClick={() =>
          navigate({
            name: "home",
          })
        }
      >
        ← Головна
      </button>
      <h1 className="mt-2 font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.02em] sm:text-[46px]">
        {"Схема "}
        {a.id}
      </h1>
      <p className="mt-2 max-w-[60ch] text-muted">
        {a.title}
        {". "}
        {a.subtitle}
        {". Пройдено "}
        {p}
        {" з "}
        {a.sessions.length}
        {" станцій."}
      </p>
      <div className="mt-6 space-y-2.5">
        {a.blocks.map((w) => {
          const k = a.sessions.filter((m) => m.block === w.n),
            N = k.filter((m) => {
              var g;
              return ((g = sessions[m.id]) == null ? undefined : g.status) === "done";
            }).length,
            h = f === w.n,
            d = k.length > 0 && N === k.length;
          return (
            <section key={w.n} className={`${lineClass(w.n)} overflow-hidden rounded-xl2 bg-sheet`}>
              <div className="h-[6px] bg-level" aria-hidden />
              <button
                type="button"
                className="flex w-full items-center gap-3.5 px-4 py-3.5 text-left sm:px-5"
                onClick={() => l(h ? -1 : w.n)}
                aria-expanded={h}
              >
                <Roundel n={w.n} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] font-extrabold leading-snug">{w.name}</span>
                  <span className="mt-1.5 flex items-center gap-[3px]" aria-label={`${N} з ${k.length} станцій`}>
                    {k.map((m) => {
                      var g;
                      return (
                        <span
                          key={m.id}
                          className={`h-[7px] flex-1 max-w-[22px] rounded-full ${((g = sessions[m.id]) == null ? undefined : g.status) === "done" ? "bg-level" : m.id === u ? "bg-level/60" : "bg-line"}`}
                        />
                      );
                    })}
                    <span className="ml-2 whitespace-nowrap text-xs tabular-nums text-muted">
                      {d ? "лінію пройдено" : `${N}/${k.length}`}
                    </span>
                  </span>
                </span>
                <span className="text-lg text-muted" aria-hidden>
                  {h ? "−" : "+"}
                </span>
              </button>
              {h && (
                <div className="px-3 pb-4 pt-1 sm:px-4">
                  <p className="px-1 pb-3 text-sm text-muted">{w.goal}</p>
                  {stageGroups(k).map((m) => (
                    <div key={m.title}>
                      {m.title && <h2 className="px-1 pb-1 pt-2 text-sm font-bold text-level">{m.title}</h2>}
                      <ol>
                        {m.items.map((g, S) => (
                          <Station key={g.id} s={g} level={a} available={o.has(g.id)} last={S === m.items.length - 1} here={g.id === u} />
                        ))}
                      </ol>
                    </div>
                  ))}
                  <p className="mt-2 rounded-lg bg-paper px-3 py-2.5 text-sm">
                    <span className="font-bold">{"Кінцева: "}</span>
                    <span className="text-muted">{w.criterion}</span>
                  </p>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
