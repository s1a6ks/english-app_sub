import { useCapability } from "@/shared/platform/claude";

export const VOICES = ["buttery", "airy", "glassy", "rounded"];

export class ClaudeSpeech {
  constructor(t) {
    this.t = t;
    this.engine = "claude";
  }
  async speak(t, n) {
    await this.t.speak(
      t.map((r) => ({
        text: r.text,
        voice: r.voice && VOICES.includes(r.voice) ? r.voice : undefined,
        language: "en",
      })),
      {
        rate: n?.rate ?? 1,
        language: "en",
      },
    );
  }
  stop() {
    this.t.stop();
  }
}

export class BrowserSpeech {
  constructor() {
    this.engine = "browser";
  }
  pickVoices() {
    const t = speechSynthesis.getVoices().filter((r) => r.lang.toLowerCase().startsWith("en")),
      n = t.filter((r) => r.lang.toLowerCase() === "en-gb");
    return (n.length >= 2 ? n : t).slice(0, 4);
  }
  speak(t, n) {
    speechSynthesis.cancel();
    const r = this.pickVoices(),
      s = new Map();
    return new Promise((l, a) => {
      t.forEach((o, u) => {
        const c = new SpeechSynthesisUtterance(o.text);
        if (((c.lang = "en-GB"), (c.rate = (n?.rate ?? 1) * 0.95), r.length)) {
          const f = o.voice ?? "default";
          s.has(f) || s.set(f, s.size % r.length);
          c.voice = r[s.get(f)];
        }
        u === t.length - 1 && ((c.onend = () => l()), (c.onerror = () => a(new Error("tts"))));
        speechSynthesis.speak(c);
      });
    });
  }
  stop() {
    speechSynthesis.cancel();
  }
}

export let speechCache = null;

export function getSpeech() {
  speechCache ??
    (speechCache = (async () => {
      const e = await useCapability("tts");
      return e ? new ClaudeSpeech(e) : typeof window < "u" && "speechSynthesis" in window ? new BrowserSpeech() : null;
    })());
  return speechCache;
}
