import { useState, useEffect } from "react";
import { getSpeech } from "@/shared/services/speech";

export function SpeakButton({ text, lines, small, label, rate }) {
  const [l, a] = useState(null),
    [o, u] = useState(false);
  if (
    (useEffect(() => {
      getSpeech().then(a);
    }, []),
    !l)
  )
    return null;
  const c =
      lines ??
      (text
        ? [
            {
              text: text,
            },
          ]
        : []),
    f = async () => {
      if (o) {
        l.stop();
        u(false);
        return;
      }
      u(true);
      try {
        await l.speak(c, {
          rate: rate,
        });
      } catch {}
      u(false);
    };
  return small ? (
    <button
      type="button"
      onClick={f}
      aria-label={o ? "Зупинити" : "Прослухати"}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border ${o ? "border-level bg-level text-white" : "border-line text-level hover:border-level"}`}
    >
      {o ? "■" : "▶"}
    </button>
  ) : (
    <button
      type="button"
      onClick={f}
      className={`inline-flex min-h-[48px] items-center gap-3 rounded-full px-6 font-semibold ${o ? "bg-ink text-sheet" : "bg-level text-white"}`}
    >
      <span aria-hidden>{o ? "■" : "▶"}</span>
      {o ? "Зупинити" : (label ?? "Слухати")}
    </button>
  );
}
