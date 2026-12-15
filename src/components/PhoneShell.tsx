import type { ReactNode } from "react";

type PhoneShellProps = {
  children: ReactNode;
  onPowerClick: () => void;
  onSettingsClick?: () => void;
  onSupportClick?: () => void;
  poweredOn: boolean;
  showHeader?: boolean;
  fullBleed?: boolean;
};

export function PhoneShell({
  children,
  onPowerClick,
  onSettingsClick,
  onSupportClick,
  poweredOn,
  showHeader = true,
  fullBleed = false,
}: PhoneShellProps) {
  return (
    <main
      className={`app-shell flex justify-center bg-cream font-sans text-ink ${
        fullBleed ? "app-shell-bleed" : ""
      }`}
    >
      <section
        className={`phone-screen flex w-full max-w-[393px] flex-col ${
          fullBleed
            ? "px-0 pb-4 pt-4 rounded-none border-0 shadow-none"
            : "p-4 rounded-[28px] border border-line shadow-sm"
        }`}
      >
        {showHeader ? (
          <header className="mb-4 flex shrink-0 items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Телефон</h1>
            <div className="flex shrink-0 items-center gap-2">
              {onSettingsClick ? (
                <button
                  type="button"
                  onClick={onSettingsClick}
                  className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-surface p-3 text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
                  aria-label="Настройки"
                >
                  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-6 w-6">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </svg>
                </button>
              ) : null}
              {onSupportClick ? (
                <button
                  type="button"
                  onClick={onSupportClick}
                  className="flex min-h-[56px] min-w-[56px] items-center justify-center rounded-full bg-sun p-3 text-ink shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
                  aria-label="Поддержать проект"
                >
                  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                    <path d="M12 21s-7.5-4.7-9.3-9.1C1.3 8.7 3.2 5.5 6.6 5.5c2 0 3.4 1.1 4.2 2.3.8-1.2 2.2-2.3 4.2-2.3 3.4 0 5.3 3.2 3.9 6.4C19.5 16.3 12 21 12 21z" />
                  </svg>
                </button>
              ) : null}
              <button
                type="button"
                onClick={onPowerClick}
                className="min-h-[56px] min-w-[56px] rounded-full bg-coral px-5 text-base font-semibold text-white shadow-md ring-4 ring-coral/30 transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
                aria-label={poweredOn ? "Выключить" : "Включить"}
              >
                {poweredOn ? "Выкл" : "Вкл"}
              </button>
            </div>
          </header>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </section>
    </main>
  );
}
