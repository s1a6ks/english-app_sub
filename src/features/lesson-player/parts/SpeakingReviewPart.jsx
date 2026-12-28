import { useState } from "react";
import { getAi } from "@/shared/services/ai";
import { Button, inputCls } from "@/shared/ui";

export function SpeakingReviewPart({ onSave }) {
  const [t, n] = useState(""),
    [r, s] = useState([]),
    [l, a] = useState("idle"),
    o = async () => {
      const f = await getAi();
      if (!f) {
        a("none");
        s((p) =>
          p.length
            ? p
            : [
                {
                  wrong: "",
                  correct: "",
                  explanation: "",
                },
              ],
        );
        return;
      }
      a("busy");
      try {
        s(await f.extractMistakes(t));
      } catch {}
      a("idle");
    },
    u = (f, p, x) =>
      s((y) =>
        y.map((w, k) =>
          k === f
            ? {
                ...w,
                [p]: x,
              }
            : w,
        ),
      ),
    c = r.filter((f) => f.wrong.trim() && f.correct.trim());
  return (
    <div className="space-y-4">
      <p className="text-[15px] text-muted">Встав сюди розбір від ChatGPT. Можна пропустити цей крок, якщо розмова була без помилок.</p>
      <textarea
        value={t}
        onChange={(f) => n(f.target.value)}
        rows={6}
        placeholder="Встав розбір помилок…"
        className="w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-base focus:border-level focus:outline-none"
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="soft" disabled={!t.trim() || l === "busy"} onClick={o}>
          {l === "busy" ? "Розбираю…" : "Витягнути помилки"}
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            s((f) => [
              ...f,
              {
                wrong: "",
                correct: "",
                explanation: "",
              },
            ])
          }
        >
          + Додати вручну
        </Button>
      </div>
      {l === "none" && <p className="text-sm text-muted">Автоматичний розбір тут недоступний — заповни помилки вручну.</p>}
      {r.length > 0 && (
        <div className="space-y-3">
          {r.map((f, p) => (
            <div key={p} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-2">
              <input className={inputCls} placeholder="Як я сказав" value={f.wrong} onChange={(x) => u(p, "wrong", x.target.value)} />
              <input className={inputCls} placeholder="Як правильно" value={f.correct} onChange={(x) => u(p, "correct", x.target.value)} />
              <input
                className={`${inputCls} sm:col-span-2`}
                placeholder="Пояснення (необов'язково)"
                value={f.explanation}
                onChange={(x) => u(p, "explanation", x.target.value)}
              />
            </div>
          ))}
          <Button
            disabled={!c.length || l === "saved"}
            onClick={() => {
              onSave(c);
              a("saved");
            }}
          >
            {l === "saved" ? `Збережено в журнал: ${c.length}` : `Зберегти в журнал помилок (${c.length})`}
          </Button>
        </div>
      )}
    </div>
  );
}
