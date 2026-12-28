import { SpeakButton } from "@/features/lesson-player/parts/SpeakButton";

export const stripMarks = (e) => e.replace(/\*\*|~~/g, "");

export function Rich({ text }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|~~[^~]+~~|\[[^\]]+\]\(https:\/\/[^)\s]+\))/g).map((t, n) => {
        if (t.startsWith("**")) return <strong key={n}>{t.slice(2, -2)}</strong>;
        if (t.startsWith("~~"))
          return (
            <s key={n} className="text-bad">
              {t.slice(2, -2)}
            </s>
          );
        const r = t.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
        return r ? (
          <a key={n} href={r[2]} target="_blank" rel="noopener noreferrer" className="font-semibold text-level underline">
            {r[1]}
            {" ↗"}
          </a>
        ) : (
          <span key={n}>{t}</span>
        );
      })}
    </>
  );
}

export function Paragraphs({ text }) {
  return (
    <>
      {text.split(/\n\n+/).map((t, n) => (
        <p key={n} className="mb-3 leading-relaxed last:mb-0">
          <Rich text={t} />
        </p>
      ))}
    </>
  );
}

export function TheoryPart({ blocks, source }) {
  return (
    <div className="space-y-5 text-[16px]">
      {source && (
        <div className="text-sm text-muted">
          {"📖 "}
          {source}
        </div>
      )}
      {blocks.map((n, r) =>
        n.kind === "text" ? (
          <div key={r}>
            <Paragraphs text={n.text} />
          </div>
        ) : n.kind === "tip" ? (
          <div key={r} className={`rounded-xl p-4 text-[15px] ${n.tone === "warn" ? "bg-bad/10" : "bg-level-soft/70"}`}>
            <Paragraphs text={n.text} />
          </div>
        ) : n.kind === "examples" ? (
          <div key={r}>
            {n.title && <div className="mb-2 font-semibold">{n.title}</div>}
            <ul className="space-y-2">
              {n.items.map((s, l) => (
                <li key={l} className="flex items-start gap-3 border-l-4 border-level/60 pl-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium">
                      <Rich text={s.en} />
                    </div>
                    {s.ua && <div className="text-sm text-muted">{s.ua}</div>}
                    {s.note && <div className="text-sm text-level">{s.note}</div>}
                  </div>
                  <SpeakButton small text={stripMarks(s.en)} />
                </li>
              ))}
            </ul>
          </div>
        ) : n.kind === "mistakes" ? (
          <div key={r}>
            <div className="mb-2 font-semibold">{n.title ?? "Типові помилки"}</div>
            <ul className="space-y-3">
              {n.items.map((s, l) => (
                <li key={l} className="rounded-xl border border-line p-3">
                  <div className="text-bad">
                    {"✗ "}
                    <s>{s.wrong}</s>
                  </div>
                  <div className="font-medium text-ok">
                    {"✓ "}
                    <Rich text={s.right} />
                  </div>
                  {s.why && (
                    <div className="mt-1 text-sm text-muted">
                      <Rich text={s.why} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : n.kind === "recap" ? (
          <div key={r} className="rounded-xl border-2 border-level/40 p-4">
            <div className="mb-2 font-semibold">
              {"📌 "}
              {n.title ?? "Шпаргалка"}
            </div>
            <ul className="list-disc space-y-1 pl-5 text-[15px]">
              {n.items.map((s, l) => (
                <li key={l}>
                  <Rich text={s} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div key={r}>
            {n.title && <div className="mb-2 font-semibold">{n.title}</div>}
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-[15px]">
                <thead className="bg-paper">
                  <tr>
                    {n.head.map((s, l) => (
                      <th key={l} className="px-3 py-2 font-semibold">
                        {s}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {n.rows.map((s, l) => (
                    <tr key={l} className="border-t border-line">
                      {s.map((a, o) => (
                        <td key={o} className="px-3 py-2 align-top">
                          <Rich text={a} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ),
      )}
    </div>
  );
}
