import { Fragment } from "react";
import { partKey } from "@/entities/lesson/model";

export const DOT = 16;

export const HERE = 26;

export const SEP = 12;

export function StepBar({ steps, fractions, current, part, results, onJump, onPage }) {
  const o = steps.length,
    u = fractions.map((N, h) => N >= 1 || h < current),
    c = steps[current],
    f = c.parts,
    p = f.length > 1,
    x = f.some((N) => N.type === "theory") && f.some((N) => N.type !== "theory"),
    y = (N) => x && N > 0 && (f[N - 1].type === "theory") != (f[N].type === "theory"),
    w = f.reduce((N, h, d) => N + (d === part ? HERE : DOT) + (y(d) ? SEP : 0), 0),
    k = `${((current + 0.5) / o) * 100}%`;
  return (
    <nav aria-label="Кроки уроку" className="relative">
      <div
        className="absolute left-[calc(100%/var(--n)/2)] right-[calc(100%/var(--n)/2)] top-[11px] h-[5px] rounded-full bg-line"
        style={{
          "--n": o,
        }}
        aria-hidden
      >
        <div
          className="h-full rounded-full bg-level transition-[width] duration-500"
          style={{
            width: `${(Math.min(current, o - 1) / Math.max(1, o - 1)) * 100}%`,
          }}
        />
      </div>
      <ol
        className="relative grid"
        style={{
          gridTemplateColumns: `repeat(${o}, minmax(0,1fr))`,
        }}
      >
        {steps.map((N, h) => {
          const d = h === current;
          return (
            <li key={N.id} className="flex min-w-0 flex-col items-center">
              <button
                type="button"
                onClick={() => onJump(h)}
                aria-current={d ? "step" : undefined}
                aria-label={`${N.title}${u[h] && !d ? ", пройдено" : ""}`}
                className="group flex max-w-full flex-col items-center gap-1.5 px-px"
              >
                <span
                  className={`block rounded-full transition-all ${d ? "h-[27px] w-[27px] border-[6px] border-level bg-sheet" : u[h] ? "mt-[4px] h-[19px] w-[19px] bg-level" : "mt-[4px] h-[19px] w-[19px] border-[3px] border-line bg-sheet group-hover:border-level/60"}`}
                />
                <span
                  className={`max-w-full truncate leading-tight ${d ? `${o > 5 ? "text-[10.5px] tracking-tight" : "text-xs"} font-extrabold text-ink sm:text-sm` : "text-[10.5px] text-muted group-hover:text-ink sm:text-xs"}`}
                >
                  {N.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="relative mt-1 h-6">
        {p && (
          <div
            role="group"
            aria-label={`Сторінки кроку «${c.title}»`}
            className="absolute top-0 flex h-6 items-center transition-[left] duration-300"
            style={{
              width: w,
              left: `clamp(0px, calc(${k} - ${w / 2}px), calc(100% - ${w}px))`,
            }}
          >
            {f.map((N, h) => {
              const d = results[partKey(c.id, N.id)],
                m = h === part,
                g = m
                  ? "w-[18px] bg-ink"
                  : d != null && d.known
                    ? "w-2 border-2 border-level bg-transparent"
                    : d != null && d.done
                      ? "w-2 bg-level"
                      : "w-2 bg-line group-hover:bg-muted";
              return (
                <Fragment key={N.id}>
                  {y(h) && (
                    <span
                      aria-hidden
                      className="grid h-6 shrink-0 place-items-center"
                      style={{
                        width: SEP,
                      }}
                    >
                      <span className="block h-3 w-px bg-muted/50" />
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onPage(h)}
                    title={N.title}
                    aria-current={m ? "page" : undefined}
                    aria-label={`${N.type === "theory" ? "Теорія" : "Сторінка"} ${h + 1}: ${N.title}${d != null && d.known ? ", пропущено як знайоме" : d != null && d.done ? ", пройдено" : ""}`}
                    className="group grid h-6 shrink-0 place-items-center"
                    style={{
                      width: m ? HERE : DOT,
                    }}
                  >
                    <span className={`block h-2 rounded-full transition-all ${g}`} />
                  </button>
                </Fragment>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
