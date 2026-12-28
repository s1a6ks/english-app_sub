import { useState, useMemo, useEffect } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { useProgram } from "@/features/progress/ProgramProvider";
import { drillQueue, plain, afterAnswer, STREAK_TO_CLOSE, drillKind, bracketed, isCorrect } from "@/features/drill/drill";
import { Spinner, Button, Progress, inputCls } from "@/shared/ui";
import { navigate } from "@/shared/lib/hashRouter";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";
import { labelById } from "@/entities/program/model";

export function DrillPage() {
  const { mistakes, ready, updateMistake } = useProgress(),
    { program } = useProgram(),
    [s, l] = useState(null),
    [a, o] = useState(0),
    [u, c] = useState(""),
    [f, p] = useState(null),
    [x, y] = useState(null),
    [w, k] = useState(null),
    [N, h] = useState({
      ok: 0,
      closed: 0,
    }),
    d = useMemo(() => new Map(mistakes.map((D) => [D.id, D])), [mistakes]),
    m = () => {
      l(drillQueue(mistakes).map((D) => D.id));
      o(0);
      h({
        ok: 0,
        closed: 0,
      });
    };
  useEffect(() => {
    ready && s === null && m();
  }, [ready]);
  const g = s?.[a],
    S = g ? d.get(g) : undefined;
  if (
    (useEffect(() => {
      c(S ? plain(S.wrong) : "");
      p(null);
      y(null);
      k(null);
    }, [g]),
    !ready || s === null)
  )
    return <Spinner />;
  const _ = (D, Q = S) => {
      if (!Q) return;
      const Ie = afterAnswer(Q, D);
      updateMistake(Ie);
      y(Q);
      k(Ie);
      D &&
        h((je) => ({
          ok: je.ok + 1,
          closed: je.closed + (Ie.resolved ? 1 : 0),
        }));
      p(D ? "ok" : "fail");
    },
    v = () => o((D) => D + 1),
    C = (
      <button
        type="button"
        className="text-sm font-bold text-muted hover:text-ink"
        onClick={() =>
          navigate({
            name: "mistakes",
          })
        }
      >
        ← Журнал помилок
      </button>
    );
  if (!S) {
    const D = drillQueue(mistakes).length;
    return (
      <div className="mx-auto max-w-[640px] px-4 pb-20 pt-6 sm:px-6">
        {C}
        <div className="mt-6 overflow-hidden rounded-xl2 bg-sheet">
          <div className="h-2 bg-level" aria-hidden />
          <div className="p-6 sm:p-8">
            <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-[-0.02em]">
              {s.length ? "Тренування завершено" : "Відкритих помилок немає"}
            </h1>
            {s.length > 0 && (
              <p className="mt-2 text-muted">
                {"Закрито помилок: "}
                {N.closed}.
              </p>
            )}
            <p className="mt-2 text-muted">
              {"Помилка закривається після "}
              {STREAK_TO_CLOSE}
              {" правильних виправлень поспіль. Краще в різні дні."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {D > 0 && <Button onClick={m}>Ще раз ({Math.min(D, 10)})</Button>}
              <Button
                variant="ghost"
                onClick={() =>
                  navigate({
                    name: "home",
                  })
                }
              >
                На головну
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  const R = drillKind(S),
    $ = bracketed(S.wrong),
    I = s.length;
  return (
    <div className="mx-auto max-w-[640px] px-4 pb-20 pt-6 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        {C}
        <span className="text-sm tabular-nums text-muted">
          {a + 1}
          {" / "}
          {I}
        </span>
      </div>
      <Progress value={a / I} className="mt-3" />
      <div className="mt-6 overflow-hidden rounded-xl2 bg-sheet p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-bold text-level">
            {R === "edit" ? (S.context ? "Виправ свою відповідь" : "Знайди й виправ помилку") : "Згадай правильний варіант"}
          </span>
          <Streak m={w ?? S} />
        </div>
        {S.context && (
          <p className="mt-3 rounded-lg bg-paper px-3 py-2 text-[15px]">
            <span className="text-muted">{"Завдання: "}</span>
            {S.context}
          </p>
        )}
        {$ && (
          <p className="mt-3 text-sm text-muted">
            {"Ти обрав: "}
            <b className="text-bad">{$}</b>
          </p>
        )}
        {R === "edit" ? (
          <textarea
            rows={2}
            className={`${inputCls} mt-3 resize-none text-[17px] leading-snug`}
            value={u}
            autoCapitalize="sentences"
            spellCheck={false}
            readOnly={f !== null}
            onChange={(D) => c(D.target.value)}
            aria-label="Виправлене речення"
          />
        ) : (
          <p className="mt-3 text-[17px]">{S.explanation ?? "Спробуй пригадати, як правильно, а потім подивись."}</p>
        )}
        {f && (
          <div className={`mt-4 rounded-lg p-3 ${f === "ok" ? "bg-ok/10" : "bg-bad/10"}`}>
            <div className={`font-bold ${f === "ok" ? "text-ok" : "text-bad"}`}>
              {f === "ok"
                ? w != null && w.resolved
                  ? "Правильно. Помилку закрито ✓"
                  : "Правильно. Ще раз — і помилка закрита"
                : f === "shown"
                  ? "Правильно так:"
                  : "Не зовсім. Правильно так:"}
            </div>
            <div className="mt-1 flex items-start gap-3">
              <div className="min-w-0 flex-1 text-[17px] font-semibold text-ok">{plain(S.correct)}</div>
              <SpeakButton text={plain(S.correct)} small />
            </div>
            {S.explanation && R === "edit" && <p className="mt-1 text-sm text-muted">{S.explanation}</p>}
          </div>
        )}
        <div className="mt-3 text-xs text-muted">{[labelById(program, S.sessionId), sourceLabel(S)].filter(Boolean).join(", ")}</div>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {f === null ? (
          R === "edit" ? (
            <>
              <button type="button" className="text-sm text-muted underline" onClick={() => _(false)}>
                Не знаю
              </button>
              <Button disabled={!u.trim()} onClick={() => _(isCorrect(S, u))}>
                Перевірити
              </Button>
            </>
          ) : (
            <Button className="ml-auto" onClick={() => p("shown")}>
              Показати
            </Button>
          )
        ) : f === "shown" ? (
          <>
            <Button
              variant="ghost"
              onClick={() => {
                updateMistake(afterAnswer(S, false));
                v();
              }}
            >
              Не згадав
            </Button>
            <Button
              onClick={() => {
                const D = afterAnswer(S, true);
                updateMistake(D);
                h((Q) => ({
                  ok: Q.ok + 1,
                  closed: Q.closed + (D.resolved ? 1 : 0),
                }));
                v();
              }}
            >
              Згадав
            </Button>
          </>
        ) : (
          <>
            {f === "fail" && u.trim() && plain(u) !== plain(S.wrong) ? (
              <button type="button" className="text-sm text-muted underline" onClick={() => _(true, x ?? S)}>
                Мій варіант теж правильний
              </button>
            ) : (
              <span />
            )}
            <Button onClick={v}>Далі</Button>
          </>
        )}
      </div>
    </div>
  );
}

export function Streak({ m }) {
  const t = m.streak ?? 0;
  return (
    <span
      className="flex items-center gap-1"
      title={`Правильно поспіль: ${t} з ${STREAK_TO_CLOSE}`}
      aria-label={`Правильно поспіль: ${t} з ${STREAK_TO_CLOSE}`}
    >
      {Array.from(
        {
          length: STREAK_TO_CLOSE,
        },
        (n, r) => (
          <span key={r} className={`h-2.5 w-2.5 rounded-full ${r < t ? "bg-ok" : "bg-line"}`} />
        ),
      )}
    </span>
  );
}

export const sourceLabel = (e) =>
  ({
    exercise: "вправа",
    speaking: "Speaking",
    writing: "Writing",
    manual: "додано вручну",
  })[e.source];
