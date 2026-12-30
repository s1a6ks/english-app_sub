import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { getAi } from "@/shared/services/ai";
import { CHECK_BATCH, applyCheck, needsCheck, parseEntries, syncPlan } from "./rezka";

const SEEN = "strong-english:rezka-seen";
const readSeen = () => { try { const v = JSON.parse(localStorage.getItem(SEEN)); return Array.isArray(v) ? v : null; } catch { return null; } };
const saveSeen = (v) => { try { localStorage.setItem(SEEN, JSON.stringify(v)); } catch { /* сховище недоступне: просто не запам'ятаємо */ } };

/**
 * Прямий зв'язок із розширенням Chrome «Rezka Subs Tutor».
 * Сторінка вітається через window.postMessage; розширення (якщо воно є в цьому браузері) відповідає словником
 * і надсилає його знову, коли додається нове слово. Без розширення нічого не відбувається.
 */
const RezkaCtx = createContext({ connected: false, total: 0 });
export const useRezka = () => useContext(RezkaCtx);

export function RezkaProvider({ children }) {
  const { ready, words: dictionary, importWords, removeWords, updateWord } = useProgress();
  const [state, setState] = useState({ connected: false, total: 0 });
  const sync = useRef(() => {});
  sync.current = (incoming) => {
    const plan = syncPlan(dictionary, incoming, readSeen());
    importWords(plan.add);
    removeWords(plan.remove);
    saveSeen(plan.seen);
  };

  useEffect(() => {
    if (!ready) return;
    const onMessage = (e) => {
      if (e.source !== window || e.data?.type !== "rezka-subs:dict") return;
      const { words } = parseEntries(e.data.dict);
      setState({ connected: true, total: words.length });
      sync.current(words);
    };
    window.addEventListener("message", onMessage);
    window.postMessage({ type: "strong-english:hello" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, [ready]);

  /* Тиха перевірка перекладу, форми й рівня: по кілька слів, поки є неперевірені. */
  const [check, setCheck] = useState("idle"); // idle | busy | off | failed
  const latest = useRef(dictionary);
  latest.current = dictionary;
  const tried = useRef(new Set());
  const running = useRef(false);
  const pending = dictionary.filter(needsCheck).length;

  const runCheck = async (retry = false) => {
    if (running.current) return;
    if (retry) tried.current.clear();
    const nextBatch = () => latest.current.filter((w) => needsCheck(w) && !tried.current.has(w.key)).slice(0, CHECK_BATCH);
    if (!nextBatch().length) return;
    running.current = true;
    setCheck("busy");
    try {
      const ai = await getAi();
      if (!ai) { setCheck("off"); return; }
      for (let batch = nextBatch(); batch.length; batch = nextBatch()) {
        batch.forEach((w) => tried.current.add(w.key));
        const done = applyCheck(batch, await ai.checkFilmWords(batch));
        for (const r of done) {
          // поки Claude відповідав, слово могли видалити або потренувати
          const now = latest.current.find((w) => w.key === r.key);
          if (now) updateWord({ ...now, en: r.en, heard: r.heard, ua: r.ua, exampleUa: r.exampleUa, level: r.level, ipa: r.ipa, meaning: r.meaning, checkedAt: r.checkedAt });
        }
        await new Promise((f) => setTimeout(f, 50));
      }
      setCheck(latest.current.some(needsCheck) ? "failed" : "idle");
    } catch (e) {
      setCheck(e?.code === "not_granted" ? "off" : "failed");
    } finally {
      running.current = false;
    }
  };
  useEffect(() => {
    if (!ready || !pending || check === "off" || check === "failed") return;
    const t = setTimeout(() => runCheck(), 1500);
    return () => clearTimeout(t);
  }, [ready, pending, check]);

  return <RezkaCtx.Provider value={{ ...state, check, pending, recheck: () => runCheck(true) }}>{children}</RezkaCtx.Provider>;
}
