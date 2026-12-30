import { useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { Button } from "@/shared/ui";
import { navigate } from "@/shared/lib/hashRouter";
import { inReview } from "@/features/review/srs";
import { REZKA, groupBySeries, parseText } from "./rezka";
import { useRezka } from "./useRezkaSync";

const Chevron = ({ open }) => (
  <svg viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 8l5 5 5-5" /></svg>
);

const count = (words) => {
  const fresh = words.filter((w) => inReview(w) && !w.lastReviewAt).length;
  const known = words.filter((w) => w.status === "known").length;
  return `слів: ${words.length}${fresh ? `, нових: ${fresh}` : ""}${known ? `, знаю: ${known}` : ""}`;
};

/** Слова з фільмів: серіал → серії → слова. Тренувати можна весь серіал або одну серію. */
export function SeriesView({ words, total, row, searching }) {
  const [open, setOpen] = useState(() => new Set());
  const toggle = (id) => setOpen((o) => { const n = new Set(o); if (!n.delete(id)) n.add(id); return n; });
  const { removeWords } = useProgress();
  const [asking, setAsking] = useState(null);
  const own = (list) => list.filter((w) => w.sessionId === REZKA).map((w) => w.key);
  const series = groupBySeries(words);
  return (
    <div className="mt-5">
      <Connection />
      {series.length === 0 && total > 0 && <p className="mt-8 text-center text-muted">Нічого не знайдено.</p>}
      <ul className="mt-3 space-y-2">
        {series.map((s) => (
          <li key={s.id} className="overflow-hidden rounded-xl2 bg-sheet">
            <button type="button" onClick={() => toggle(s.id)} aria-expanded={open.has(s.id)} className="flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left">
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug">{s.title}</span>
                <span className="block text-sm text-muted">{count(s.words)}</span>
              </span>
              <Chevron open={open.has(s.id)} />
            </button>
            {open.has(s.id) && (
              <div className="border-t border-line">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  {s.words.some(inReview) && (
                    <Button onClick={() => navigate({ name: "train", topic: s.id })}>{s.episodes.length > 1 ? "Тренувати весь серіал" : "Тренувати слова"}</Button>
                  )}
                  {own(s.words).length > 0 && (asking === s.id ? (
                    <span className="flex flex-wrap items-center gap-3 text-sm">
                      Видалити слів: {own(s.words).length}? Прогрес теж зникне.
                      <Button size="sm" variant="danger" className="min-h-[44px]" onClick={() => { removeWords(own(s.words)); setAsking(null); }}>Видалити</Button>
                      <Button size="sm" variant="ghost" className="min-h-[44px]" onClick={() => setAsking(null)}>Ні</Button>
                    </span>
                  ) : (
                    <button type="button" className="min-h-[44px] text-sm text-muted underline hover:text-ink" onClick={() => setAsking(s.id)}>{searching ? "Видалити знайдені" : "Видалити всі слова"}</button>
                  ))}
                </div>
                {s.episodes.length === 1 && s.episodes[0].title === "Без серії"
                  ? <ul className="divide-y divide-line border-t border-line">{s.words.map((w) => row(w))}</ul>
                  : s.episodes.map((e) => (
                    <section key={e.id} className="border-t border-line">
                      <div className="flex items-center gap-2 pr-4">
                        <button type="button" onClick={() => toggle(e.id)} aria-expanded={open.has(e.id)} className="flex min-h-[60px] min-w-0 flex-1 items-center gap-2 py-2 pl-4 text-left">
                          <Chevron open={open.has(e.id)} />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold leading-snug">{e.title}</span>
                            <span className="block text-sm text-muted">{count(e.words)}</span>
                          </span>
                        </button>
                        {e.words.some(inReview) && <Button size="sm" variant="soft" className="min-h-[44px]" aria-label={`Тренувати: ${e.title}`} onClick={() => navigate({ name: "train", topic: e.id })}>Тренувати</Button>}
                      </div>
                      {open.has(e.id) && <ul className="divide-y divide-line border-t border-line">{e.words.map((w) => row(w))}</ul>}
                    </section>
                  ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Connection() {
  const { connected, total, check, pending, recheck } = useRezka();
  const { importWords } = useProgress();
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  const load = (raw) => {
    const { words, skipped } = parseText(raw);
    if (!words.length) { setNote("Не бачу тут слів. Потрібен файл CSV або текст, скопійований з розширення."); return; }
    const added = importWords(words);
    setNote(`Прочитано слів: ${words.length}. Нових додано: ${added}.${skipped ? ` Без перекладу пропущено: ${skipped}.` : ""}`);
    setText("");
  };

  return (
    <div className="rounded-xl2 bg-sheet p-4">
      <p className="text-[15px]">
        {connected
          ? <><b className="text-ok">Розширення підключено.</b> У ньому слів: {total}. Нові з'являтимуться тут самі.</>
          : "Слова, які ти зберіг у розширенні для субтитрів, групуються тут за серіалами й серіями. Якщо відкрити додаток у Chrome з оновленим розширенням, вони додадуться самі."}
      </p>
      {pending > 0 && (check === "off" || check === "failed" ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span>{check === "off" ? "Щоб Claude перевірив переклад і рівень слів, дозволь додатку звертатися до нього." : `Не вдалося перевірити переклад. Чекають слів: ${pending}.`}</span>
          <Button size="sm" variant="soft" className="min-h-[44px]" onClick={recheck}>{check === "off" ? "Перевірити переклад" : "Спробувати ще"}</Button>
        </div>
      ) : <p className="mt-2 text-sm text-muted" role="status">Claude перевіряє переклад і рівень. Лишилося слів: {pending}.</p>)}
      <details className="mt-2">
        <summary className="min-h-[36px] cursor-pointer py-1 text-sm font-semibold text-level">Додати слова вручну</summary>
        <p className="mt-1 text-sm text-muted">У розширенні натисни «CSV» і вибери збережений файл або «Копіювати» і встав текст сюди.</p>
        <input type="file" accept=".csv,.json,text/csv,application/json" aria-label="Файл зі словами" className="mt-3 block w-full text-sm"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; f?.text().then(load, () => setNote("Не вдалося прочитати файл.")); }} />
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Текст зі словами" placeholder="Або встав скопійований текст"
          className="mt-3 w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-base focus:border-level focus:outline-none" />
        <Button size="sm" className="mt-2 min-h-[44px]" disabled={!text.trim()} onClick={() => load(text)}>Додати</Button>
      </details>
      {note && <p role="status" className="mt-2 text-sm">{note}</p>}
    </div>
  );
}
