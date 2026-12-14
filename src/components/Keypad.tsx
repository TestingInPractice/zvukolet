import type { LetterId } from "../domain/letters";
import { resolveMediaUrl, toThumbnailKey } from "../domain/media-url";

type KeypadProps = {
  letters: readonly { id: LetterId; char: string; order: number; imageKey?: string }[];
  onSelect: (letterId: LetterId) => void;
  fill?: boolean;
};

export function Keypad({ letters, onSelect, fill = false }: KeypadProps) {
  return (
    <div
      className={`grid grid-cols-4 gap-2 ${fill ? "h-full auto-rows-fr" : ""}`}
      role="group"
      aria-label="Кнопки букв"
    >
      {letters.map((letter) => {
        const thumb = letter.imageKey ? resolveMediaUrl(toThumbnailKey(letter.imageKey)) : null;
        return (
          <button
            key={letter.id}
            type="button"
            onClick={() => onSelect(letter.id)}
            className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-key bg-cream text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.97] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky ${
              fill ? "min-h-[56px]" : "min-h-[68px]"
            }`}
            aria-label={`Буква ${letter.char}`}
          >
            {thumb ? (
              <>
                <div className="absolute inset-1.5">
                  <img
                    src={thumb}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-contain"
                    decoding="async"
                    loading="lazy"
                  />
                </div>
                <span className="absolute left-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-xl font-extrabold leading-none text-ink shadow ring-1 ring-line">
                  {letter.char}
                </span>
              </>
            ) : (
              <span className={`font-extrabold leading-none ${fill ? "text-4xl" : "text-3xl"}`}>
                {letter.char}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
