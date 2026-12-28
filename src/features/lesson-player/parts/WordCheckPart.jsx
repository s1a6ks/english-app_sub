import { useState } from "react";
import { Progress, Button } from "@/shared/ui";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export function WordCheckPart({ words, source, saved, onDone }) {
  const [s, l] = useState(() => (Array.isArray(saved) ? saved : words.map(() => null))),
    a = s.filter(Boolean).length,
    o = a === words.length,
    u = words.filter((f, p) => s[p] === "unknown"),
    c = (f, p) => l((x) => x.map((y, w) => (w === f ? p : y)));
  return (
    <div>
      {source && (
        <div className="mb-3 text-sm text-muted">
          {"📖 "}
          {source}
        </div>
      )}
      <p className="mb-3 text-[15px] text-muted">
        Пройдись по всій лексиці теми. Чесно відміть, що знаєш. Усі слова підуть у словник: знайомі — з позначкою «Знаю», незнайомі — «Вчу».
      </p>
      <div className="mb-4 flex items-center gap-3">
        <Progress value={a / words.length} />
        <span className="whitespace-nowrap text-sm text-muted">
          {a}/{words.length}
        </span>
      </div>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {words.map((f, p) => (
          <li key={f.en} className="flex flex-wrap items-center gap-3 p-3">
            <SpeakButton text={f.en} small />
            <div className="min-w-[8rem] flex-1">
              <div className="text-[17px] font-semibold">{f.en}</div>
              <div className={`text-sm ${s[p] ? "text-muted" : "select-none text-transparent"}`} aria-hidden={!s[p]}>
                {f.ua}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => c(p, "known")}
                className={`min-h-[40px] rounded-lg border px-3 text-sm font-semibold ${s[p] === "known" ? "border-ok bg-ok/10 text-ok" : "border-line"}`}
              >
                Знаю
              </button>
              <button
                type="button"
                onClick={() => c(p, "unknown")}
                className={`min-h-[40px] rounded-lg border px-3 text-sm font-semibold ${s[p] === "unknown" ? "border-bad bg-bad/10 text-bad" : "border-line"}`}
              >
                Не знаю
              </button>
            </div>
          </li>
        ))}
      </ul>
      {o && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <span className="font-semibold">
            {"Знайомих: "}
            {words.length - u.length}
            {" · нових: "}
            {u.length}
          </span>
          <Button
            onClick={() =>
              onDone(
                words.filter((f, p) => s[p] === "known"),
                u,
                s,
              )
            }
          >
            Готово
          </Button>
        </div>
      )}
    </div>
  );
}
