import type { ReactNode } from "react";

type PhoneShellProps = {
  children: ReactNode;
  onPowerClick: () => void;
  poweredOn: boolean;
  showHeader?: boolean;
  fullBleed?: boolean;
};

export function PhoneShell({
  children,
  onPowerClick,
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
          <header className="mb-4 flex shrink-0 items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-ink">Азбука в стихах</h1>
              <p className="mt-1 text-sm text-ink-soft">Смартфон для маленьких рук</p>
            </div>
            <button
              type="button"
              onClick={onPowerClick}
              className="min-h-[64px] min-w-[64px] rounded-full bg-coral px-5 text-base font-semibold text-white shadow-md ring-4 ring-coral/30 transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
              aria-label={poweredOn ? "Выключить" : "Включить"}
            >
              {poweredOn ? "Выкл" : "Вкл"}
            </button>
          </header>
        ) : null}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </section>
    </main>
  );
}
