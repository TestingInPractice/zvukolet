import { useState } from "react";
import { WARMUP_EXERCISES } from "../domain/articulation";
import { SourcesPanel } from "./SourcesPanel";

type WarmupExercisesProps = {
  onBack: () => void;
};

export function WarmupExercises({ onBack }: WarmupExercisesProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Назад на главный экран"
          className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          ← Назад
        </button>
        <p className="text-sm font-semibold text-ink-soft">Разминка для язычка</p>
      </div>

      <p className="rounded-card bg-cream p-4 text-base font-semibold text-ink ring-1 ring-line">
        Сделай разминку перед занятием. Нажимай на карточку, чтобы увидеть, как выполнять.
      </p>

      <ul className="space-y-3">
        {WARMUP_EXERCISES.map((exercise) => {
          const isOpen = openId === exercise.id;
          const panelId = `warmup-panel-${exercise.id}`;
          const buttonId = `warmup-button-${exercise.id}`;
          return (
            <li key={exercise.id} className="rounded-card bg-surface shadow-sm ring-1 ring-line">
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : exercise.id)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-card px-4 py-3 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
              >
                <span>
                  <span className="block text-lg font-extrabold text-ink">{exercise.title}</span>
                  <span className="block text-sm font-semibold text-ink-soft">{exercise.goal}</span>
                </span>
                <span aria-hidden="true" className="text-xl font-extrabold text-ink-soft">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div id={panelId} role="region" aria-labelledby={buttonId} className="px-4 pb-4">
                  <p className="text-base text-ink">{exercise.movement}</p>
                  <p className="mt-2 text-sm font-semibold text-ink-soft">
                    {exercise.holdSeconds
                      ? `Держи ${exercise.holdSeconds} секунд`
                      : `Повтори ${exercise.repeats} раз`}
                  </p>
                  <details className="mt-3 rounded-2xl bg-cream px-3 py-2 ring-1 ring-line">
                    <summary className="cursor-pointer text-sm font-semibold text-ink-soft">
                      Что даёт для речи
                    </summary>
                    <p className="mt-2 text-base text-ink">{exercise.benefit}</p>
                  </details>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <SourcesPanel variant="warmup" />
    </div>
  );
}
