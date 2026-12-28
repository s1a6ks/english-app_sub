export function Button({ variant = "primary", size = "md", className = "", ...r }) {
  const s =
      "inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed select-none",
    l = size === "md" ? "min-h-[44px] px-5 text-[15px]" : "min-h-[36px] px-3 text-sm",
    a = {
      primary: "bg-level text-sheet hover:bg-level/90",
      soft: "bg-level-soft text-level hover:bg-level-soft/70",
      ghost: "border border-line bg-sheet text-ink hover:bg-paper",
      danger: "border border-bad/40 text-bad hover:bg-bad/10",
    }[variant];
  return <button type="button" className={`${s} ${l} ${a} ${className}`} {...r} />;
}

export function Card({ children, className = "" }) {
  return <div className={`rounded-xl2 bg-sheet p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function Pill({ children, tone = "neutral" }) {
  const n = {
    neutral: "bg-paper text-muted border-line",
    level: "bg-level-soft text-level border-transparent",
    ok: "bg-ok/10 text-ok border-transparent",
    bad: "bg-bad/10 text-bad border-transparent",
  }[tone];
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${n}`}>
      {children}
    </span>
  );
}

export function Progress({ value, className = "" }) {
  const n = Math.max(0, Math.min(1, value));
  return (
    <div
      className={`h-2 w-full overflow-hidden rounded-full bg-line ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(n * 100)}
    >
      <div
        className="h-full rounded-full bg-level transition-[width] duration-500"
        style={{
          width: `${n * 100}%`,
        }}
      />
    </div>
  );
}

export function Feedback({ ok, children }) {
  return <div className={`mt-2 rounded-lg px-3 py-2 text-sm ${ok ? "bg-ok/10 text-ok" : "bg-bad/10 text-bad"}`}>{children}</div>;
}

export function Spinner({ label = "Завантаження…" }) {
  return <div className="py-16 text-center text-muted">{label}</div>;
}

export const inputCls =
  "w-full rounded-xl border border-line bg-sheet px-3 py-2.5 text-base text-ink placeholder:text-muted/70 focus:border-level focus:outline-none";

export function Roundel({ n: e, size = "md", className = "" }) {
  const r = {
    sm: "h-7 w-7 text-[13px]",
    md: "h-10 w-10 text-[17px]",
    lg: "h-14 w-14 text-[24px]",
  }[size];
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full bg-level font-display font-extrabold leading-none text-sheet ${r} ${className}`}
      aria-hidden
    >
      {e === 99 ? "★" : e}
    </span>
  );
}

export const lineClass = (e) => (e ? `line-${e}` : "");
