type SettingsPanelProps = {
  onBack: () => void;
  onOpenConstructor: () => void;
};

export function SettingsPanel({ onBack, onOpenConstructor }: SettingsPanelProps) {
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Назад"
        className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
      >
        ← Назад
      </button>
      <div className="space-y-3 rounded-card bg-surface p-4 shadow-sm ring-1 ring-line">
        <div>
          <p className="text-2xl font-extrabold text-ink">Настройки</p>
          <p className="mt-1 text-sm text-ink-soft">Редактор наборов слов</p>
        </div>
        <button
          type="button"
          onClick={onOpenConstructor}
          className="min-h-[64px] w-full rounded-2xl bg-sun px-4 text-left text-lg font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          Наборы слов
        </button>
      </div>
    </div>
  );
}
