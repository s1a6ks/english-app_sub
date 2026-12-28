export const MARKS = [
  {
    v: "easy",
    t: "Легко",
    d: () => "Іди далі, повторювати не треба.",
  },
  {
    v: "some",
    t: "Місцями важко",
    d: (e) => `Переглянь теорію саме там, де вагався (${e}).`,
  },
  {
    v: "hard",
    t: "Важко",
    d: (e) => `Повтори теорію й вправи: ${e}.`,
  },
];

export function TestReportPart({ tests, results, saved, onMark }) {
  const s = saved && typeof saved == "object" && !Array.isArray(saved) ? saved : {};
  return (
    <div className="space-y-3">
      <p className="text-[15px] text-muted">Балів немає. Познач чесно, як ішла кожна тема, і побачиш, що робити далі.</p>
      {tests.map((l) => {
        const a = /^\d/.test(l.units) ? `Units ${l.units}` : l.units,
          o = l.parts.some((c) => {
            var f;
            return (f = results[c]) == null ? undefined : f.done;
          }),
          u = MARKS.find((c) => c.v === s[l.title]);
        return (
          <div key={l.title} className="rounded-xl border border-line p-4">
            <div className="font-semibold">{l.title}</div>
            <div className="text-sm text-muted">
              {a}
              {!o && ", ще не пройдено"}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {MARKS.map((c) => (
                <button
                  key={c.v}
                  type="button"
                  aria-pressed={u?.v === c.v}
                  onClick={() =>
                    onMark({
                      ...s,
                      [l.title]: c.v,
                    })
                  }
                  className={`min-h-[44px] rounded-lg border px-2 text-sm font-semibold ${u?.v === c.v ? "border-level bg-level-soft text-level" : "border-line hover:border-level"}`}
                >
                  {c.t}
                </button>
              ))}
            </div>
            {u && <p className="mt-2 text-[15px]">{u.d(a)}</p>}
          </div>
        );
      })}
    </div>
  );
}
