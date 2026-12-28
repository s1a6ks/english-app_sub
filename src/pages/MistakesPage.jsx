import { useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { useProgram } from "@/features/progress/ProgramProvider";
import { Spinner, Button, inputCls } from "@/shared/ui";
import { navigate } from "@/shared/lib/hashRouter";
import { drillQueue, plain, STREAK_TO_CLOSE } from "@/features/drill/drill";
import { labelById } from "@/entities/program/model";

export function MistakesPage() {
  const { mistakes, ready, updateMistake, removeMistake, addMistakes } = useProgress(),
    { program } = useProgram(),
    [a, o] = useState(false),
    [u, c] = useState({
      wrong: "",
      correct: "",
      explanation: "",
    });
  if (!ready) return <Spinner />;
  const f = mistakes.filter((p) => a || !p.resolved).sort((p, x) => x.createdAt - p.createdAt);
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
      <h1 className="mt-2 font-display text-[32px] font-extrabold sm:text-[44px]">Журнал помилок</h1>
      <p className="mt-1 text-muted">
        Неправильний варіант, правильний, пояснення і свій приклад. Помилка закривається сама, коли ти двічі поспіль виправиш її в
        тренуванні.
      </p>
      {drillQueue(mistakes).length > 0 && (
        <Button
          className="mt-4"
          onClick={() =>
            navigate({
              name: "drill",
            })
          }
        >
          Потренувати ({drillQueue(mistakes).length})
        </Button>
      )}
      <details className="mt-5 rounded-xl2 border border-line bg-sheet p-4">
        <summary className="cursor-pointer font-semibold">+ Додати помилку вручну</summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input
            className={inputCls}
            placeholder="Як я написав / сказав"
            value={u.wrong}
            onChange={(p) =>
              c({
                ...u,
                wrong: p.target.value,
              })
            }
          />
          <input
            className={inputCls}
            placeholder="Як правильно"
            value={u.correct}
            onChange={(p) =>
              c({
                ...u,
                correct: p.target.value,
              })
            }
          />
          <input
            className={`${inputCls} sm:col-span-2`}
            placeholder="Пояснення"
            value={u.explanation}
            onChange={(p) =>
              c({
                ...u,
                explanation: p.target.value,
              })
            }
          />
        </div>
        <Button
          className="mt-3"
          disabled={!u.wrong || !u.correct}
          onClick={() => {
            addMistakes([
              {
                ...u,
                sessionId: "—",
                source: "manual",
              },
            ]);
            c({
              wrong: "",
              correct: "",
              explanation: "",
            });
          }}
        >
          Додати
        </Button>
      </details>
      <label className="mt-4 flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" className="h-5 w-5" checked={a} onChange={(p) => o(p.target.checked)} />
        {" Показати виправлені"}
      </label>
      {f.length === 0 ? (
        <p className="mt-10 text-center text-muted">Помилок немає. Вони з'являтимуться з вправ і Speaking.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {f.map((p) => (
            <li key={p.id} className={`rounded-xl2 border border-line bg-sheet p-4 ${p.resolved ? "opacity-60" : ""}`}>
              {p.context && <div className="text-sm text-muted">{p.context}</div>}
              <div className="flex items-start justify-between gap-3">
                <div className="text-bad line-through decoration-1">{plain(p.wrong) || "—"}</div>
                {!p.resolved && (
                  <span
                    className="flex shrink-0 gap-1 pt-1.5"
                    title={`Правильно поспіль у тренуванні: ${p.streak ?? 0} з ${STREAK_TO_CLOSE}`}
                  >
                    {Array.from(
                      {
                        length: STREAK_TO_CLOSE,
                      },
                      (x, y) => (
                        <span key={y} className={`h-2 w-2 rounded-full ${y < (p.streak ?? 0) ? "bg-ok" : "bg-line"}`} />
                      ),
                    )}
                  </span>
                )}
              </div>
              <div className="font-semibold text-ok">{plain(p.correct)}</div>
              {p.explanation && <div className="mt-1 text-sm text-muted">{p.explanation}</div>}
              <input
                className={`${inputCls} mt-3`}
                placeholder="Мій приклад з правильним варіантом"
                defaultValue={p.ownExample ?? ""}
                onBlur={(x) => {
                  x.target.value !== (p.ownExample ?? "") &&
                    updateMistake({
                      ...p,
                      ownExample: x.target.value,
                    });
                }}
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>
                  {[
                    labelById(program, p.sessionId),
                    p.source === "exercise"
                      ? "вправа"
                      : p.source === "speaking"
                        ? "Speaking"
                        : p.source === "writing"
                          ? "Writing"
                          : "вручну",
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      updateMistake({
                        ...p,
                        resolved: !p.resolved,
                        streak: 0,
                      })
                    }
                  >
                    {p.resolved ? "Повернути" : "Виправлено"}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => removeMistake(p.id)}>
                    Видалити
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
