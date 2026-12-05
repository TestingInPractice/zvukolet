type SetSelectorProps = {
  sets: readonly { id: string; name: string }[];
  activeSetId: string;
  onSelect: (setId: string) => void;
  onAdd?: () => void;
};

export function SetSelector({ sets, activeSetId, onSelect, onAdd }: SetSelectorProps) {
  return (
    <div className="space-y-2 rounded-card bg-surface px-4 py-3 shadow-sm ring-1 ring-line">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs uppercase tracking-wide text-ink-soft">Набор</p>
        {onAdd ? (
          <button
            type="button"
            onClick={onAdd}
            className="min-h-[44px] rounded-key bg-mint/30 px-4 text-sm font-semibold text-ink ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            Добавить набор
          </button>
        ) : null}
      </div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Наборы">
        {sets.map((set) => (
          <button
            key={set.id}
            type="button"
            onClick={() => onSelect(set.id)}
            aria-pressed={set.id === activeSetId}
            className={`min-h-[56px] shrink-0 rounded-key px-4 text-sm font-semibold shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky ${
              set.id === activeSetId
                ? "bg-sun text-ink"
                : "bg-cream text-ink-soft ring-1 ring-line"
            }`}
          >
            {set.name}
          </button>
        ))}
      </div>
    </div>
  );
}
