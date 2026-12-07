import type { ReactNode } from "react";

type PhoneShellProps = {
  children: ReactNode;
  onPowerClick: () => void;
  poweredOn: boolean;
};

export function PhoneShell({ children, onPowerClick, poweredOn }: PhoneShellProps) {
  return (
    <main className="app-shell flex justify-center bg-cream font-sans text-ink">
      <section className="w-full max-w-[393px] rounded-[28px] border border-line p-4 shadow-sm">
        <header className="mb-5 flex items-center justify-between gap-4">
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
        {children}
      </section>
    </main>
  );
}
