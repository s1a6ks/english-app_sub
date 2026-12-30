/** Дані, які створює учень. Зберігаються через репозиторій прогресу. */
export type WordStatus = "new" | "learning" | "known";

export type DictionaryWord = {
  key: string;
  en: string;
  ua: string;
  collocation?: string;
  example?: string;
  exampleUa?: string;
  /** Урок, де слово додано; "rezka" — прийшло з розширення для субтитрів. */
  sessionId: string;
  status: WordStatus;
  addedAt: number;
  /** Інтервальне повторення: коробка 0..6, коли показати знову. */
  box?: number;
  nextReviewAt?: number;
  lastReviewAt?: number;
  lapses?: number;
  /** Слово з фільму чи серіалу (розширення Rezka Subs Tutor). */
  series?: string;
  episode?: string;
  ipa?: string;
  level?: string;
  meaning?: string;
  /** Коли Claude перевірив переклад, форму й рівень слова з фільму. */
  checkedAt?: number;
  /** Як слово звучало в субтитрах, якщо словникова форма інша. */
  heard?: string;
};
