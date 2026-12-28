import { useState, useEffect, useMemo } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { partKey } from "@/entities/lesson/model";
import { navigate } from "@/shared/lib/hashRouter";
import { Roundel, Card, Button } from "@/shared/ui";
import { StepBar } from "@/features/lesson-player/StepBar";
import { TheoryPart } from "@/features/lesson-player/parts/TheoryPart";
import { WordsPart } from "@/features/lesson-player/parts/WordsPart";
import { TopicMapPart } from "@/features/lesson-player/parts/TopicMapPart";
import { TestReportPart } from "@/features/lesson-player/parts/TestReportPart";
import { WordCheckPart } from "@/features/lesson-player/parts/WordCheckPart";
import { ExerciseView } from "@/features/exercises/ExerciseView";
import { SpeakingPart } from "@/features/lesson-player/parts/SpeakingPart";
import { SpeakingReviewPart } from "@/features/lesson-player/parts/SpeakingReviewPart";
import { TextPart } from "@/features/lesson-player/parts/TextPart";
import { ShadowingPart } from "@/features/lesson-player/parts/ShadowingPart";
import { SummaryPart } from "@/features/lesson-player/parts/SummaryPart";

export const PASSIVE = ["theory", "words", "speaking", "speakingReview", "text", "shadowing", "testReport"];

export function freshProgress(e) {
  const t = Date.now();
  return {
    sessionId: e,
    status: "in_progress",
    position: {
      step: 0,
      part: 0,
    },
    parts: {},
    startedAt: t,
    updatedAt: t,
  };
}

export function LessonPlayer({ lesson, session, label }) {
  const { sessions, saveSession, addWords, addMistakes } = useProgress(),
    [o, u] = useState(() => sessions[lesson.id] ?? freshProgress(lesson.id)),
    [c, f] = useState(null),
    [p, x] = useState(false),
    { step, part } = o.position,
    k = lesson.steps[Math.min(step, lesson.steps.length - 1)],
    N = k.parts[Math.min(part, k.parts.length - 1)],
    h = partKey(k.id, N.id),
    d = o.parts[h];
  useEffect(() => {
    f(null);
    x(false);
  }, [h]);
  const m = useMemo(
      () =>
        lesson.steps.map(
          (O) =>
            O.parts.filter((B) => {
              var de;
              return (de = o.parts[partKey(O.id, B.id)]) == null ? undefined : de.done;
            }).length / O.parts.length,
        ),
      [lesson, o.parts],
    ),
    g = lesson.steps.reduce((O, B) => O + B.parts.length, 0),
    S = lesson.steps.reduce(
      (O, B) =>
        O +
        B.parts.filter((de) => {
          var Re;
          return (Re = o.parts[partKey(B.id, de.id)]) == null ? undefined : Re.done;
        }).length,
      0,
    ),
    _ = (O) => {
      const B = {
        ...O,
        updatedAt: Date.now(),
      };
      u(B);
      saveSession(B);
    },
    v = (O) => ({
      ...o,
      parts: {
        ...o.parts,
        [h]: {
          ...(o.parts[h] ?? {
            done: false,
          }),
          ...O,
          at: Date.now(),
        },
      },
    }),
    C = (O, B, de = o) => {
      _({
        ...de,
        position: {
          step: O,
          part: B,
        },
      });
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    },
    R = (O) => {
      if (part + 1 < k.parts.length) return C(step, part + 1, O);
      if (step + 1 < lesson.steps.length) return C(step + 1, 0, O);
      _(O);
    },
    $ = () => {
      if (part > 0) return C(step, part - 1);
      if (step > 0) return C(step - 1, lesson.steps[step - 1].parts.length - 1);
    },
    I = () => {
      const O = PASSIVE.includes(N.type)
        ? v({
            done: true,
          })
        : o;
      N.type === "words" && !(d != null && d.done) && addWords(N.words, lesson.id);
      R(O);
    },
    D = () =>
      R(
        v({
          skipped: true,
        }),
      ),
    Q = () =>
      R(
        v({
          done: true,
          known: true,
          skipped: false,
        }),
      ),
    Ie = (O) => {
      f(O);
      _(
        v({
          done: true,
          answers: O.answers,
          skipped: false,
          known: false,
        }),
      );
    },
    je = () => {
      c &&
        (addMistakes(
          c.wrong.map((O) => ({
            ...O,
            sessionId: lesson.id,
            source: "exercise",
          })),
        ),
        x(true));
    },
    Pe = N.type === "exercise",
    _n = Pe || N.type === "wordCheck" || N.type === "topicMap",
    M = N.type === "summary",
    Z = !_n || !!(d != null && d.done),
    K = step === lesson.steps.length - 1 && part === k.parts.length - 1;
  return (
    <div className="mx-auto max-w-[760px] px-4 pb-24 pt-4 sm:px-6">
      <div className="sticky top-0 z-10 -mx-4 bg-paper/95 px-4 pb-3 pt-2 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            className="flex items-center gap-2 text-sm font-bold text-muted hover:text-ink"
            onClick={() =>
              navigate({
                name: "level",
                level: session.level,
              })
            }
          >
            <span aria-hidden>←</span>
            <Roundel n={session.block} size="sm" />
            <span>
              {"Схема "}
              {session.level}
            </span>
          </button>
          <span className="text-sm tabular-nums text-muted">
            {S}
            {" / "}
            {g}
          </span>
        </div>
        <StepBar
          steps={lesson.steps}
          fractions={m}
          current={step}
          part={Math.min(part, k.parts.length - 1)}
          results={o.parts}
          onJump={(O) => C(O, 0)}
          onPage={(O) => C(step, O)}
        />
      </div>
      <header className="mb-5 mt-4">
        <div className="text-sm font-bold text-level">
          {label}
          {" — "}
          {k.title}
        </div>
        <h1 className="mt-1 font-display text-[26px] font-extrabold leading-tight tracking-[-0.01em] sm:text-[32px]">{N.title}</h1>
        {k.parts.length > 1 && (
          <div className="mt-1 text-sm text-muted">
            {"Сторінка "}
            {part + 1}
            {" з "}
            {k.parts.length}
          </div>
        )}
        {Pe && d?.known && <div className="mt-2 text-sm text-muted">Ти позначив цю вправу як знайому. Можеш усе одно пройти її нижче.</div>}
      </header>
      <Card>
        {N.type === "theory" && <TheoryPart blocks={N.blocks} source={N.source} />}
        {N.type === "words" && <WordsPart words={N.words} source={N.source} />}
        {N.type === "topicMap" && (
          <TopicMapPart
            key={h}
            groups={N.groups}
            source={N.source}
            intro={N.intro}
            saved={d?.answers}
            onDone={(O, B, de) => {
              addWords(B, lesson.id, "learning");
              addWords(O, lesson.id, "known");
              _(
                v({
                  done: true,
                  answers: de,
                  skipped: false,
                }),
              );
            }}
          />
        )}
        {N.type === "testReport" && (
          <TestReportPart
            tests={N.tests}
            results={o.parts}
            saved={d?.answers}
            onMark={(O) =>
              _(
                v({
                  done: true,
                  answers: O,
                }),
              )
            }
          />
        )}
        {N.type === "wordCheck" && (
          <WordCheckPart
            key={h}
            words={N.words}
            source={N.source}
            saved={d?.answers}
            onDone={(O, B, de) => {
              addWords(B, lesson.id, "learning");
              addWords(O, lesson.id, "known");
              _(
                v({
                  done: true,
                  answers: de,
                  skipped: false,
                }),
              );
            }}
          />
        )}
        {N.type === "exercise" && <ExerciseView key={h} data={N.exercise} saved={d?.answers} onComplete={Ie} />}
        {N.type === "speaking" && <SpeakingPart {...N} />}
        {N.type === "speakingReview" && (
          <SpeakingReviewPart
            onSave={(O) =>
              addMistakes(
                O.map((B) => ({
                  ...B,
                  sessionId: lesson.id,
                  source: "speaking",
                })),
              )
            }
          />
        )}
        {N.type === "text" && <TextPart key={h} {...N} />}
        {N.type === "shadowing" && <ShadowingPart key={h} lines={N.lines} />}
        {N.type === "summary" && (
          <SummaryPart
            skipped={Object.values(o.parts).filter((O) => O.skipped && !O.done).length}
            checklist={N.checklist}
            initial={{
              assessment: o.assessment,
              note: o.note,
            }}
            stats={[
              {
                label: "частин пройдено",
                value: `${S}/${g}`,
              },
              {
                label: "головних слів",
                value: String(
                  lesson.steps
                    .flatMap((O) => O.parts)
                    .reduce(
                      (O, B) =>
                        O +
                        (B.type === "words"
                          ? B.words.length
                          : B.type === "topicMap"
                            ? B.groups.reduce((de, Re) => de + Re.words.filter((ir) => ir.core).length, 0) ||
                              B.groups.reduce((de, Re) => de + Re.words.length, 0)
                            : 0),
                      0,
                    ),
                ),
              },
              {
                label: "хвилин",
                value: `~${lesson.minutes}`,
              },
            ].filter((O) => O.value !== "0")}
            onFinish={(O, B) => {
              const de = {
                ...v({
                  done: true,
                }),
                status: "done",
                assessment: O,
                note: B,
                completedAt: Date.now(),
              };
              _(de);
              navigate({
                name: "level",
                level: session.level,
              });
            }}
          />
        )}
        {Pe && d?.done && c && c.wrong.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper p-3 text-sm">
            <span>Те, у чому помилився, можна потренувати пізніше.</span>
            <Button size="sm" variant="soft" disabled={p} onClick={je}>
              {p ? "Додано в журнал" : "Додати в журнал помилок"}
            </Button>
          </div>
        )}
      </Card>
      {!M && (
        <div className="mt-5 flex items-center justify-between gap-3">
          <Button variant="ghost" disabled={step === 0 && part === 0} onClick={$}>
            Назад
          </Button>
          <div className="flex items-center gap-3">
            {Pe && !(d != null && d.done) && (
              <button
                type="button"
                className="text-sm text-muted underline hover:text-ink"
                onClick={Q}
                title="Закрити цю вправу як пройдену: тема знайома"
              >
                Знаю, пропустити
              </button>
            )}
            {_n && !(d != null && d.done) && (
              <button type="button" className="text-sm text-muted underline hover:text-ink" onClick={D} title="Повернуся пізніше">
                Відкласти
              </button>
            )}
            <Button disabled={!Z} onClick={I}>
              {K ? "Завершити" : "Далі"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
