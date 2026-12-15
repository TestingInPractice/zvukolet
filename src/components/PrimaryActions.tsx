type PrimaryActionsProps = {
  onOpenLetters: () => void;
  onOpenSounds: () => void;
  onOpenWarmup: () => void;
};

export function PrimaryActions({ onOpenLetters, onOpenSounds, onOpenWarmup }: PrimaryActionsProps) {
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onOpenWarmup}
        className="min-h-[64px] w-full rounded-2xl bg-cream px-4 text-left text-lg font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
      >
        Разминка для язычка
      </button>
      <button
        type="button"
        onClick={onOpenSounds}
        className="min-h-[64px] w-full rounded-2xl bg-surface px-4 text-left text-lg font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
      >
        Как произносить буквы
      </button>
      <button
        type="button"
        onClick={onOpenLetters}
        className="min-h-[64px] w-full rounded-2xl bg-sun px-4 text-left text-lg font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
      >
        Показать буквы
      </button>
    </div>
  );
}
