import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export function WordsPart({ words, source }) {
  return (
    <div>
      {source && (
        <div className="mb-3 text-sm text-muted">
          {"📖 "}
          {source}
        </div>
      )}
      <p className="mb-4 text-[15px] text-muted">Після цього кроку все звідси автоматично потрапить у твій словник.</p>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {words.map((n) => (
          <li key={n.en} className="flex items-start gap-3 p-3 sm:p-4">
            <SpeakButton text={[n.en, n.example].filter(Boolean).join(". ")} small />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[17px] font-bold">{n.en}</span>
                <span className="text-muted">
                  {"— "}
                  {n.ua}
                </span>
              </div>
              {n.collocation && <div className="mt-0.5 text-sm text-level">{n.collocation}</div>}
              {n.example && <div className="mt-1 text-[15px] italic">{n.example}</div>}
              {n.exampleUa && <div className="text-sm text-muted">{n.exampleUa}</div>}
              {n.note && <div className="mt-1 text-sm text-muted">{n.note}</div>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
