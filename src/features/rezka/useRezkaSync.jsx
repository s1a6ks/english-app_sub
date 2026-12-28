import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useProgress } from "@/features/progress/ProgressProvider";
import { parseEntries } from "./rezka";

/**
 * Прямий зв'язок із розширенням Chrome «Rezka Subs Tutor».
 * Сторінка вітається через window.postMessage; розширення (якщо воно є в цьому браузері) відповідає словником
 * і надсилає його знову, коли додається нове слово. Без розширення нічого не відбувається.
 */
const RezkaCtx = createContext({ connected: false, total: 0 });
export const useRezka = () => useContext(RezkaCtx);

export function RezkaProvider({ children }) {
  const { ready, importWords } = useProgress();
  const [state, setState] = useState({ connected: false, total: 0 });
  const doImport = useRef(importWords);
  doImport.current = importWords;

  useEffect(() => {
    if (!ready) return;
    const onMessage = (e) => {
      if (e.source !== window || e.data?.type !== "rezka-subs:dict") return;
      const { words } = parseEntries(e.data.dict);
      setState({ connected: true, total: words.length });
      doImport.current(words);
    };
    window.addEventListener("message", onMessage);
    window.postMessage({ type: "strong-english:hello" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, [ready]);

  return <RezkaCtx.Provider value={state}>{children}</RezkaCtx.Provider>;
}
