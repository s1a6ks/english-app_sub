import { useProgress, ProgressProvider } from "@/features/progress/ProgressProvider";
import { navigate, useRoute } from "@/shared/lib/hashRouter";
import { LevelPage } from "@/pages/LevelPage";
import { LessonPage } from "@/pages/LessonPage";
import { DictionaryPage } from "@/pages/DictionaryPage";
import { MistakesPage } from "@/pages/MistakesPage";
import { ReviewPage } from "@/pages/ReviewPage";
import { TrainPage } from "@/pages/TrainPage";
import { RezkaProvider } from "@/features/rezka/useRezkaSync";
import { DrillPage } from "@/pages/DrillPage";
import { HomePage } from "@/pages/HomePage";
import { ProgramProvider } from "@/features/progress/ProgramProvider";

export function Header() {
  const { storage, saveError } = useProgress();
  return (
    <>
      <header className="flex items-center justify-between gap-3 bg-[#15171a] px-4 py-2.5 text-white sm:px-6">
        <button
          type="button"
          className="flex items-center gap-2 font-display text-[15px] font-extrabold"
          onClick={() =>
            navigate({
              name: "home",
            })
          }
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[12px] text-[#15171a]" aria-hidden>
            SE
          </span>
          Strong English
        </button>
        <nav className="flex items-center gap-1 text-sm font-semibold">
          <button
            type="button"
            className="rounded-lg px-3 py-2 text-white/70 hover:text-white"
            onClick={() =>
              navigate({
                name: "dictionary",
              })
            }
          >
            Словник
          </button>
          <button
            type="button"
            className="rounded-lg px-3 py-2 text-white/70 hover:text-white"
            onClick={() =>
              navigate({
                name: "mistakes",
              })
            }
          >
            Помилки
          </button>
          {storage && (
            <span
              className="hidden text-xs font-normal text-white/60 sm:inline"
              title={storage === "cloud" ? "Прогрес синхронізується між пристроями" : "Прогрес зберігається лише в цьому браузері"}
            >
              {storage === "cloud" ? "☁ синхронізовано" : "● лише цей пристрій"}
            </span>
          )}
        </nav>
      </header>
      {saveError && <div className="bg-bad/10 px-4 py-2 text-center text-sm text-bad">{saveError}</div>}
    </>
  );
}

export function Routes() {
  const e = useRoute();
  switch (e.name) {
    case "level":
      return <LevelPage level={e.level} />;
    case "lesson":
      return <LessonPage sessionId={e.sessionId} />;
    case "dictionary":
      return <DictionaryPage />;
    case "mistakes":
      return <MistakesPage />;
    case "review":
      return <ReviewPage key={e.topic ?? "all"} topicId={e.topic} />;
    case "train":
      return <TrainPage key={`t-${e.topic ?? "all"}`} topicId={e.topic} />;
    case "drill":
      return <DrillPage />;
    default:
      return <HomePage />;
  }
}

export function App() {
  return (
    <ProgramProvider>
      <ProgressProvider>
        <RezkaProvider>
          <div className="min-h-screen font-sans">
            <Header />
            <Routes />
          </div>
        </RezkaProvider>
      </ProgressProvider>
    </ProgramProvider>
  );
}
