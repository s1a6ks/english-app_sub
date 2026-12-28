import { getPlugin } from "@/features/exercises/registry";

export function ExerciseView({ data, saved, onComplete }) {
  const r = getPlugin(data.kind);
  if (!r)
    return (
      <div className="text-bad">
        {"Невідомий тип вправи: "}
        {data.kind}
      </div>
    );
  const s = r.schema.safeParse(data);
  if (!s.success) return <div className="text-bad">Помилка в даних вправи ({data.kind})</div>;
  const l = r.Component;
  return (
    <div>
      <p className="mb-4 text-[15px] text-muted">{data.instruction}</p>
      <l data={s.data} saved={saved} onComplete={onComplete} />
    </div>
  );
}
