import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { parseEntries, syncPlan } from "./rezka";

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
  const { ready, words: dictionary, importWords, removeWords } = useProgress();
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

  return <RezkaCtx.Provider value={state}>{children}</RezkaCtx.Provider>;
}
