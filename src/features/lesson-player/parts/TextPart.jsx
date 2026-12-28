import { useState } from "react";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export function TextPart({ mode, before, task, lines, showTranscript }) {
  const [l, a] = useState(mode === "read"),
    [o, u] = useState(1);
  return (
    <div className="space-y-5">
      {before && (
        <div className="rounded-xl bg-paper p-4 text-[15px]">
          <b>
            {"Перед тим як "}
            {mode === "listen" ? "слухати" : "читати"}:
          </b>{" "}
          {before}
        </div>
      )}
      <div className="rounded-xl bg-level-soft/70 p-4 text-[16px] font-semibold">{task}</div>
      {(mode === "listen" || lines.some((c) => c.speaker)) && (
        <div className="flex flex-wrap items-center gap-3">
          <SpeakButton
            lines={lines.map((c) => ({
              text: c.text,
              voice: c.voice,
            }))}
            rate={o}
            label={mode === "listen" ? "Слухати діалог" : "Слухати з текстом"}
          />
          <label className="flex items-center gap-2 text-sm text-muted">
            Швидкість
            <select
              value={o}
              onChange={(c) => u(Number(c.target.value))}
              className="min-h-[40px] rounded-lg border border-line bg-sheet px-2 text-base"
            >
              <option value={0.8}>0.8×</option>
              <option value={1}>1×</option>
              <option value={1.15}>1.15×</option>
            </select>
          </label>
        </div>
      )}
      {mode === "listen" && showTranscript && !l && (
        <button type="button" className="text-sm font-semibold text-level underline" onClick={() => a(true)}>
          Показати текст (третє прослуховування)
        </button>
      )}
      {l && (
        <div className="space-y-2 rounded-xl border border-line p-4 text-[16px] leading-relaxed">
          {lines.map((c, f) => (
            <p key={f} className="whitespace-pre-line">
              {c.speaker && <b className="mr-2 text-level">{c.speaker}:</b>}
              {c.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
