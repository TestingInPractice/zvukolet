import type { LetterId } from "../domain/letters";
import { resolveMediaUrl, toThumbnailKey } from "../domain/media-url";

type KeypadLetter = { id: LetterId; char: string; order: number; imageKey?: string };

type KeypadProps = {
  letters: readonly KeypadLetter[];
  onSelect: (letterId: LetterId) => void;
  fill?: boolean;
};

type KeypadEntry =
  | { kind: "single"; letter: KeypadLetter }
  | { kind: "group"; id: string; label: string; letters: readonly KeypadLetter[]; showImages: boolean };

const GROUPS: readonly { id: string; ids: readonly LetterId[]; showImages: boolean }[] = [
  { id: "group-е-ё", ids: ["е", "ё"], showImages: true },
  { id: "group-ъ-ы-ь", ids: ["ъ", "ы", "ь"], showImages: false },
];

function buildEntries(letters: readonly KeypadLetter[]): KeypadEntry[] {
  const byId = new Map(letters.map((letter) => [letter.id, letter]));
  const groupedIds = new Set(GROUPS.flatMap((group) => group.ids));
  const entries: KeypadEntry[] = [];

  for (const letter of letters) {
    const group = GROUPS.find((item) => item.ids[0] === letter.id);
    if (group) {
      const groupLetters = group.ids
        .map((id) => byId.get(id))
        .filter((item): item is KeypadLetter => item !== undefined);
      entries.push({
        kind: "group",
        id: group.id,
        label: groupLetters.map((item) => item.char).join(" "),
        letters: groupLetters,
        showImages: group.showImages,
      });
      continue;
    }
    if (groupedIds.has(letter.id)) {
      continue;
    }
    entries.push({ kind: "single", letter });
  }

  return entries;
}

function LetterBadge({ char, className }: { char: string; className: string }) {
  return (
    <span className={className}>
      {char}
    </span>
  );
}

export function Keypad({ letters, onSelect, fill = false }: KeypadProps) {
  const entries = buildEntries(letters);

  return (
    <div
      className={`grid grid-cols-4 gap-2 ${fill ? "h-full auto-rows-fr" : ""}`}
      role="group"
      aria-label="Кнопки букв"
    >
      {entries.map((entry) => {
        if (entry.kind === "single") {
          const letter = entry.letter;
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
                  <LetterBadge
                    char={letter.char}
                    className="absolute left-1 top-1 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-xl font-extrabold leading-none text-ink shadow ring-1 ring-line"
                  />
                </>
              ) : (
                <span className={`font-extrabold leading-none ${fill ? "text-4xl" : "text-3xl"}`}>
                  {letter.char}
                </span>
              )}
            </button>
          );
        }

        return (
          <div
            key={entry.id}
            className={`relative flex h-full w-full overflow-hidden rounded-key bg-cream text-ink shadow-sm ring-1 ring-line ${
              fill ? "min-h-[56px]" : "min-h-[68px]"
            }`}
            aria-label={`Буквы ${entry.label}`}
            role="group"
          >
            {entry.showImages ? (
              <div className="grid h-full w-full grid-cols-2 gap-1 p-1.5">
                {entry.letters.map((letter) => {
                  const thumb = letter.imageKey ? resolveMediaUrl(toThumbnailKey(letter.imageKey)) : null;
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => onSelect(letter.id)}
                      aria-label={`Буква ${letter.char}`}
                      className="relative flex min-h-0 items-center justify-center overflow-hidden rounded-[10px] bg-white/60 transition duration-[120ms] active:scale-[0.97] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-contain"
                          decoding="async"
                          loading="lazy"
                        />
                      ) : null}
                      <LetterBadge
                        char={letter.char}
                        className="absolute left-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/95 text-sm font-extrabold leading-none text-ink shadow ring-1 ring-line"
                      />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid h-full w-full grid-cols-3">
                {entry.letters.map((letter) => (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => onSelect(letter.id)}
                    aria-label={`Буква ${letter.char}`}
                    className="flex min-h-0 items-center justify-center transition duration-[120ms] active:scale-[0.97] focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-sky"
                  >
                    <span className="text-2xl font-extrabold leading-none">{letter.char}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
