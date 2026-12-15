import { useEffect, useState } from "react";
import { audioRepo } from "../domain/audio";
import { getLetterArticulation } from "../domain/articulation";
import { getAdjacentLetterId, type LetterDirection, type LetterId } from "../domain/letters";
import { SourcesPanel } from "./SourcesPanel";

type SoundBoardProps = {
  letterId: LetterId;
  onBack: () => void;
  onNavigateLetter: (direction: LetterDirection) => void;
};

export function SoundBoard({ letterId, onBack, onNavigateLetter }: SoundBoardProps) {
  const guide = getLetterArticulation(letterId);
  const [audioMessage, setAudioMessage] = useState("");
  const previousLetterId = getAdjacentLetterId(letterId, -1);
  const nextLetterId = getAdjacentLetterId(letterId, 1);

  const badges: string[] = [guide.soundType];
  if (guide.voicing !== "не применимо") {
    badges.push(guide.voicing);
  }
  if (guide.hardness !== "не применимо") {
    badges.push(guide.hardness);
  }

  useEffect(() => {
    setAudioMessage("");
    return () => {
      audioRepo.stop();
    };
  }, [letterId]);

  function handleReplay() {
    const key = `audio/letter-${letterId}.wav`;
    void audioRepo.play(key).then((result) => {
      setAudioMessage(result.ok ? "Звук сыграл" : "Не удалось сыграть звук");
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          ← Назад
        </button>
        <p className="text-sm font-semibold text-ink-soft">Как произносить букву {letterId}</p>
      </div>

      <section className="rounded-card bg-surface p-5 text-center shadow-sm ring-1 ring-line">
        <p className="text-[clamp(4rem,20vw,6rem)] font-extrabold leading-none text-ink">{letterId}</p>
        <p className="mt-2 text-2xl font-extrabold text-ink">Звук {guide.sound}</p>
        <ul className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Характеристика звука">
          {badges.map((badge) => (
            <li key={badge} className="rounded-full bg-cream px-3 py-1 text-sm font-semibold text-ink-soft ring-1 ring-line">
              {badge}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-center">
          <div className="h-28 w-28">
            <svg
              aria-label={`Рот произносит звук ${guide.sound}`}
              role="img"
              className="h-full w-full"
              viewBox="0 0 200 200"
            >
              <circle cx="100" cy="100" fill="#F6D7B0" r="92" stroke="#E8A87C" strokeWidth="4" />
              <path d="M44 96 Q100 62 156 96" fill="none" stroke="#D94F4F" strokeLinecap="round" strokeWidth="12" />
              <ellipse cx="100" cy="112" fill="#5A2323" rx="46" ry="30" />
              <ellipse cx="100" cy="122" fill="#FF8A8A" rx="30" ry="13" />
              <rect fill="#FFF8E7" height="10" rx="5" width="72" x="64" y="90" />
            </svg>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink-soft">{guide.mouthHint}</p>
      </section>

      <section className="rounded-card bg-cream p-4 ring-1 ring-line">
        <p className="text-sm font-semibold text-ink-soft">По шагам</p>
        <ol className="mt-2 space-y-2">
          {guide.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-lg font-semibold text-ink">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-base font-extrabold text-ink">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        {guide.syllables && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-ink-soft">Повтори слоги</p>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Слоги для повтора">
              {guide.syllables.map((syllable) => (
                <li key={syllable} className="rounded-key bg-surface px-3 py-2 text-lg font-bold text-ink ring-1 ring-line">
                  {syllable}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {guide.detailText ? (
        <section className="rounded-card bg-surface p-4 text-left shadow-sm ring-1 ring-line">
          <p className="text-sm font-semibold text-ink-soft">Подробно об укладе</p>
          <p className="mt-2 whitespace-pre-line text-lg leading-relaxed text-ink">{guide.detailText}</p>
          {guide.detailImageKey && (
            <img
              src={`${import.meta.env.BASE_URL}images/${guide.detailImageKey}`}
              alt={guide.detailImageAlt ?? "Артикуляционный уклад"}
              className="mt-4 w-full rounded-xl object-contain"
              loading="lazy"
            />
          )}
        </section>
      ) : (
        <SourcesPanel variant="letter" />
      )}

      <button
        type="button"
        onClick={handleReplay}
        className="min-h-[56px] w-full rounded-2xl bg-sun font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
      >
        Повторить звук
      </button>
      {audioMessage && (
        <p role="status" aria-live="polite" className="text-center text-sm font-semibold text-ink-soft">
          {audioMessage}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-label="Предыдущая буква"
          onClick={() => onNavigateLetter(-1)}
          disabled={!previousLetterId}
          className="min-h-[56px] rounded-2xl bg-surface px-3 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          ← Пред.
        </button>
        <button
          type="button"
          aria-label="Следующая буква"
          onClick={() => onNavigateLetter(1)}
          disabled={!nextLetterId}
          className="min-h-[56px] rounded-2xl bg-surface px-3 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          След. →
        </button>
      </div>
    </div>
  );
}
