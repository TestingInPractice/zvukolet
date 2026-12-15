import { MODE_SHORT_LABELS, type Mode } from "../domain/content";

type HomeControlsProps = {
  activeSetId: string;
  mode: Mode;
  onSelectMode: (mode: Mode) => void;
  onSelectSet: (setId: string) => void;
  sets: readonly { id: string; name: string }[];
};

const MODES: readonly Mode[] = ["alphabet", "rhyme", "music"];

export function HomeControls({ activeSetId, mode, onSelectMode, onSelectSet, sets }: HomeControlsProps) {
  return (
    <div className="rounded-card bg-surface p-3 shadow-sm ring-1 ring-line">
      <p className="text-xs uppercase tracking-wide text-ink-soft">Набор</p>
      <div className="-mx-1 mt-2 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Наборы">
        {sets.map((set) => (
          <button
            key={set.id}
            type="button"
            onClick={() => onSelectSet(set.id)}
            aria-pressed={set.id === activeSetId}
            className={`min-h-[56px] shrink-0 rounded-key px-3 text-sm font-semibold shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky ${
              set.id === activeSetId
                ? "bg-sun text-ink"
                : "bg-cream text-ink-soft ring-1 ring-line"
            }`}
          >
            {set.name}
          </button>
        ))}
      </div>
      <div className="mt-3 border-t border-line pt-3">
        <p className="text-xs uppercase tracking-wide text-ink-soft">Режим</p>
        <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Выбор режима">
          {MODES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSelectMode(item)}
              aria-pressed={item === mode}
              className={`flex min-h-[56px] items-center justify-center rounded-key px-2 text-center text-sm font-semibold leading-tight shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky ${
                item === mode
                  ? "bg-sun text-ink"
                  : "bg-cream text-ink-soft ring-1 ring-line"
              }`}
            >
              {MODE_SHORT_LABELS[item]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
