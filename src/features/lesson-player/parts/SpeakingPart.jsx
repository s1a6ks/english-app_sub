import { useState } from "react";
import { Pill, Button } from "@/shared/ui";
import { copyText } from "@/shared/lib/clipboard";

export function SpeakingPart({ task, duration, questions, useGrammar, useWords, prompt }) {
  const [a, o] = useState("idle");
  return (
    <div className="space-y-5 text-[16px]">
      <div className="rounded-xl bg-level-soft/70 p-4">
        <div className="text-sm font-semibold text-level">
          {"Завдання · "}
          {duration}
        </div>
        <div className="mt-1 text-[17px] font-semibold leading-snug">{task}</div>
      </div>
      <div>
        <div className="mb-2 font-semibold">Обов'язково вжий</div>
        <div className="flex flex-wrap gap-2">
          {useGrammar.map((u) => (
            <Pill key={u} tone="level">
              {u}
            </Pill>
          ))}
          {useWords.map((u) => (
            <Pill key={u}>{u}</Pill>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-2 font-semibold">Питання, які тобі поставлять</div>
        <ol className="list-decimal space-y-1 pl-5">
          {questions.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ol>
      </div>
      <div className="rounded-xl border border-line p-4">
        <div className="font-semibold">Як пройти</div>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px]">
          <li>Натисни «Копіювати промпт».</li>
          <li>Відкрий ChatGPT, встав промпт і увімкни голосовий режим.</li>
          <li>Говори англійською; ChatGPT ставитиме питання по одному.</li>
          <li>
            {"Коли закінчиш, скажи "}
            <b>“Finish”</b>
            {" — отримаєш розбір помилок."}
          </li>
          <li>Скопіюй розбір і встав на наступному кроці — помилки підуть у журнал.</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={async () => o((await copyText(prompt)) ? "ok" : "fail")}>
            {a === "ok" ? "Скопійовано ✓" : "Копіювати промпт"}
          </Button>
        </div>
        {a === "fail" && (
          <textarea
            readOnly
            value={prompt}
            rows={8}
            onFocus={(u) => u.currentTarget.select()}
            className="mt-3 w-full rounded-xl border border-line bg-paper p-3 text-sm"
          />
        )}
      </div>
    </div>
  );
}
