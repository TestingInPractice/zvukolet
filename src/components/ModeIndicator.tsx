import { MODE_LABELS, type Mode } from "../domain/content";

type ModeIndicatorProps = {
  mode: Mode;
  onSelect: (mode: Mode) => void;
};

const MODES: readonly Mode[] = ["alphabet", "rhyme", "music"];

export function ModeIndicator({ mode, onSelect }: ModeIndicatorProps) {
  return (
    <div className="space-y-3 rounded-card bg-surface p-3 shadow-sm ring-1 ring-line">
      <p className="text-xs uppercase tracking-wide text-ink-soft">Режим</p>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Выбор режима">
        {MODES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            aria-pressed={item === mode}
            className={`flex min-h-[56px] items-center justify-center rounded-key px-2 text-center text-sm font-semibold leading-tight shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky ${
              item === mode
                ? "bg-sun text-ink"
                : "bg-cream text-ink-soft ring-1 ring-line"
            }`}
          >
            {MODE_LABELS[item]}
          </button>
        ))}
      </div>
    </div>
  );
}
