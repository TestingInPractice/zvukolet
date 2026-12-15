import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { AudioResult } from "../domain/audio";
import { MODE_LABELS, makeDebugResponse, type LetterContent, type Mode } from "../domain/content";
import { getAdjacentLetterId, type LetterDirection, type LetterId } from "../domain/letters";
import { describeMediaKey, resolveMediaUrl } from "../domain/media-url";
import { SourcesPanel } from "./SourcesPanel";

const SWIPE_MIN_DISTANCE = 48;
const SWIPE_HORIZONTAL_RATIO = 1.5;

type ContentPanelProps = {
  audioResult: AudioResult | null;
  content: LetterContent;
  mode: Mode;
  onBack: () => void;
  onNavigateLetter: (direction: LetterDirection) => void;
  onOpenSound: () => void;
  onReplayAudio: () => void;
  onStopAudio: () => void;
  selectedLetterId: LetterId;
};

function audioMessage(result: AudioResult | null): string {
  if (!result) {
    return "Аудио ещё не запускалось";
  }
  if (result.reason) {
    return result.reason;
  }
  if (result.attemptedKey === "") {
    return "Аудио не назначено";
  }
  if (result.missingAssets.length > 0) {
    return `Аудиофайл не найден: ${describeMediaKey(result.attemptedKey)}`;
  }
  return "Аудио воспроизведено";
}

export function ContentPanel({
  audioResult,
  content,
  mode,
  onBack,
  onNavigateLetter,
  onOpenSound,
  onReplayAudio,
  onStopAudio,
  selectedLetterId,
}: ContentPanelProps) {
  const [imageError, setImageError] = useState(false);
  const swipeStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const imageKey = content.alphabet.imageKey.trim();
  const showImage = mode === "alphabet" && imageKey !== "" && !imageError;
  const previousLetterId = getAdjacentLetterId(selectedLetterId, -1);
  const nextLetterId = getAdjacentLetterId(selectedLetterId, 1);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary) {
      return;
    }
    swipeStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < SWIPE_MIN_DISTANCE || Math.abs(deltaX) < Math.abs(deltaY) * SWIPE_HORIZONTAL_RATIO) {
      return;
    }

    onNavigateLetter(deltaX < 0 ? 1 : -1);
  }

  function handlePointerCancel() {
    swipeStart.current = null;
  }

  let body: string;
  if (mode === "alphabet") {
    body = content.alphabet.wordRu || "Слово не задано";
  } else if (mode === "rhyme") {
    body = content.rhyme.text || "Стих не задан";
  } else {
    body = content.melody.title || "Мелодия не задана";
  }

  return (
    <div
      className="touch-pan-y space-y-4"
      onPointerCancel={handlePointerCancel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <div className="flex items-center">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          ← Назад
        </button>
      </div>
      <div className="rounded-card bg-surface p-5 shadow-sm ring-1 ring-line">
        <p className="text-sm font-semibold text-ink-soft">{MODE_LABELS[mode]}</p>
        <p className="text-[clamp(4.5rem,22vw,7rem)] font-extrabold leading-none text-ink">{selectedLetterId}</p>
        {showImage && (
          <img
            src={resolveMediaUrl(imageKey)}
            alt={`Картинка для буквы ${selectedLetterId}`}
            onError={() => setImageError(true)}
            className="mt-4 h-40 w-40 rounded-card object-contain ring-1 ring-line"
          />
        )}
        {mode === "alphabet" && imageKey === "" && <p className="mt-3 text-sm text-ink-soft">Картинка не задана</p>}
        {mode === "alphabet" && imageKey !== "" && imageError && (
          <p className="mt-3 text-sm text-danger">Картинка не найдена: {describeMediaKey(imageKey)}</p>
        )}
        <p className="mt-4 text-2xl font-semibold text-ink">{body}</p>
        <p className="mt-2 text-sm text-ink-soft">{audioMessage(audioResult)}</p>
      </div>
      {mode === "alphabet" && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={onOpenSound}
            aria-label={`Как говорить букву ${selectedLetterId}`}
            className="min-h-[56px] w-full rounded-2xl bg-surface font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            Как говорить
          </button>
          <SourcesPanel variant="letter" />
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-label="Предыдущая буква"
          onClick={() => onNavigateLetter(-1)}
          disabled={!previousLetterId}
          className="min-h-[56px] rounded-2xl bg-surface px-3 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          ← Предыдущая
        </button>
        <button
          type="button"
          aria-label="Следующая буква"
          onClick={() => onNavigateLetter(1)}
          disabled={!nextLetterId}
          className="min-h-[56px] rounded-2xl bg-surface px-3 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          Следующая →
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onReplayAudio}
          className="min-h-[56px] rounded-2xl bg-cream font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          Повторить звук
        </button>
        <button
          type="button"
          onClick={onStopAudio}
          className="min-h-[56px] rounded-2xl bg-sun font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          Остановить звук
        </button>
      </div>
      <details className="rounded-2xl bg-ink p-4 text-sm text-cream">
        <summary className="cursor-pointer font-semibold">Отладочный ответ</summary>
        <pre className="mt-3 overflow-auto whitespace-pre-wrap">{makeDebugResponse(content, mode, audioResult?.missingAssets ?? [])}</pre>
      </details>
    </div>
  );
}
