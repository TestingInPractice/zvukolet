import { getLetterArticulation } from "../domain/articulation";
import { LETTERS, type LetterId } from "../domain/letters";

type SoundsIndexProps = {
  onBack: () => void;
  onSelectLetter: (letterId: LetterId) => void;
};

export function SoundsIndex({ onBack, onSelectLetter }: SoundsIndexProps) {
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
        <p className="text-sm font-semibold text-ink-soft">Как произносить буквы</p>
      </div>

      <p className="rounded-card bg-cream p-4 text-base font-semibold text-ink ring-1 ring-line">
        Выбери букву, чтобы увидеть, как правильно её произносить.
      </p>

      <ul className="grid grid-cols-4 gap-2" aria-label="Список букв">
        {LETTERS.map((letter) => {
          const guide = getLetterArticulation(letter.id);
          return (
            <li key={letter.id}>
              <button
                type="button"
                onClick={() => onSelectLetter(letter.id)}
                aria-label={`Как произносить букву ${letter.id}`}
                className="flex min-h-[64px] w-full flex-col items-center justify-center rounded-2xl bg-surface px-1 py-2 shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
              >
                <span className="text-2xl font-extrabold leading-none text-ink">{letter.id}</span>
                <span className="mt-1 text-[0.7rem] font-semibold text-ink-soft">{guide.sound}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
