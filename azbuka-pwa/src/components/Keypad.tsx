import type { LetterId } from "../domain/letters";

type KeypadProps = {
  letters: readonly { id: LetterId; char: string; order: number }[];
  onSelect: (letterId: LetterId) => void;
};

export function Keypad({ letters, onSelect }: KeypadProps) {
  return (
    <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3" role="group" aria-label="Кнопки букв">
      {letters.map((letter) => (
        <button
          key={letter.id}
          type="button"
          onClick={() => onSelect(letter.id)}
          className="flex min-h-[68px] w-full items-center justify-center rounded-key bg-surface text-3xl font-bold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] active:bg-mint focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          aria-label={`Буква ${letter.char}`}
        >
          {letter.char}
        </button>
      ))}
    </div>
  );
}
