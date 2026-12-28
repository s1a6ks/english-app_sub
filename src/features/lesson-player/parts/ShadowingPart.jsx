import { useState } from "react";
import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export function ShadowingPart({ lines }) {
  const [t, n] = useState(lines.map(() => false));
  return (
    <div className="space-y-4">
      <p className="text-[15px] text-muted">
        Прослухай фразу й одразу повтори вголос — з тим самим темпом і інтонацією. По 2–3 рази кожну.
      </p>
      <ul className="space-y-2">
        {lines.map((r, s) => (
          <li key={s} className="flex items-center gap-3 rounded-xl border border-line p-3">
            <SpeakButton text={r.text} small rate={0.9} />
            <span className="flex-1 text-[16px]">{r.text}</span>
            <label className="flex shrink-0 items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                className="h-5 w-5 accent-[rgb(var(--level))]"
                checked={t[s]}
                onChange={() => n((l) => l.map((a, o) => (o === s ? !a : a)))}
              />
              повторив
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
