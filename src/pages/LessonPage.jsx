import { useState, useEffect } from "react";
import { useProgram } from "@/features/progress/ProgramProvider";
import { useProgress } from "@/features/progress/ProgressProvider";
import { loadLesson } from "@/entities/lesson/model";
import { Spinner, lineClass, Card, Button } from "@/shared/ui";
import { findSession, sessionLabel, sessionTitle } from "@/entities/program/model";
import { navigate } from "@/shared/lib/hashRouter";
import { LessonPlayer } from "@/features/lesson-player/LessonPlayer";

export function LessonPage({ sessionId }) {
  const { program } = useProgram(),
    { ready } = useProgress(),
    [r, s] = useState(null),
    [l, a] = useState(null);
  if (
    (useEffect(() => {
      s(null);
      a(null);
      loadLesson(sessionId)
        .then(s)
        .catch((f) => a(String(f?.message ?? f)));
    }, [sessionId]),
    !program || !ready)
  )
    return <Spinner />;
  const o = findSession(program, sessionId);
  if (!o) return <p className="p-8">Сесію не знайдено</p>;
  const { session, level } = o;
  return l ? (
    <div data-level={session.level} className={`mx-auto max-w-[760px] px-4 pt-8 ${lineClass(session.block)}`}>
      <Card>
        <div className="text-sm font-semibold text-level">
          {level.id}
          {" · "}
          {sessionLabel(session, level)}
        </div>
        <h1 className="mt-1 font-display text-2xl font-extrabold">{sessionTitle(session)}</h1>
        <p className="mt-1 text-muted">Цей урок ще готується. Ось що в ньому буде:</p>
        <ul className="mt-4 space-y-1 text-[15px]">
          {session.grammarTopic && (
            <li>
              <b>Grammar:</b> {session.grammarUnit}
              {" — "}
              {session.grammarTopic}
            </li>
          )}
          {session.vocabTopic && (
            <li>
              <b>Vocabulary:</b> {session.vocabUnit}
              {" — "}
              {session.vocabTopic}
            </li>
          )}
          {session.speaking && (
            <li>
              <b>Speaking:</b> {session.speaking}
            </li>
          )}
          {session.rlTopic && (
            <li>
              <b>{session.rl === "R" ? "Reading" : "Listening"}:</b> {session.rlTopic}
            </li>
          )}
          {session.writing && (
            <li>
              <b>Writing:</b> {session.writing}
            </li>
          )}
        </ul>
        <Button
          className="mt-5"
          variant="ghost"
          onClick={() =>
            navigate({
              name: "level",
              level: session.level,
            })
          }
        >
          До програми
        </Button>
      </Card>
    </div>
  ) : r ? (
    <div data-level={session.level} className={lineClass(session.block)}>
      <LessonPlayer lesson={r} session={session} label={sessionLabel(session, level)} />
    </div>
  ) : (
    <Spinner />
  );
}
