import { useMemo, useState } from "react";

const CLOUDTIPS_URL = "https://pay.cloudtips.ru/p/e21e29f5";

type DonateFlowProps = {
  onClose: () => void;
};

type Problem = {
  a: number;
  b: number;
  options: number[];
};

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(items: readonly T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

function makeProblem(): Problem {
  const a = randomInt(2, 9);
  const b = randomInt(2, 9);
  const answer = a + b;
  const pool = [answer - 2, answer - 1, answer + 1, answer + 2, answer + 8, answer + 10, answer + 12]
    .filter((value) => value > 0 && value !== answer);
  const distractors = shuffle(Array.from(new Set(pool))).slice(0, 2);
  while (distractors.length < 2) {
    const extra = answer + 100 + distractors.length;
    if (!distractors.includes(extra) && extra !== answer) {
      distractors.push(extra);
    }
  }
  return { a, b, options: shuffle([answer, ...distractors]) };
}

export function DonateFlow({ onClose }: DonateFlowProps) {
  const [problem, setProblem] = useState<Problem>(() => makeProblem());
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(false);
  const answer = useMemo(() => problem.a + problem.b, [problem]);

  function handleAnswer(value: number) {
    if (value === answer) {
      setSolved(true);
      setWrong(false);
      return;
    }
    setWrong(true);
    setProblem(makeProblem());
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={solved ? "Поддержать проект" : "Проверка для взрослых"}
    >
      <button
        type="button"
        aria-label="Закрыть фон"
        className="absolute inset-0"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-card bg-surface p-6 shadow-xl ring-1 ring-line">
        {!solved ? (
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
              Экран для взрослых
            </p>
            <h2 className="text-2xl font-extrabold text-ink">
              Сколько будет {problem.a} + {problem.b}?
            </h2>
            {wrong && <p className="text-sm text-danger">Попробуйте ещё раз.</p>}
            <div className="grid grid-cols-3 gap-3">
              {problem.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleAnswer(option)}
                  className="min-h-[56px] rounded-2xl bg-cream font-bold text-ink ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
                >
                  {option}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[52px] w-full rounded-2xl bg-surface font-semibold text-ink ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
            >
              Отмена
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-center text-3xl font-extrabold text-ink">Поддержать проект</h2>
            <p className="text-center text-sm text-ink-soft">
              Пожертвование откроется на странице CloudTips в новой вкладке.
            </p>
            <a
              href={CLOUDTIPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[64px] items-center justify-center rounded-2xl bg-sun px-5 text-lg font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
            >
              CloudTips
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[52px] w-full rounded-2xl bg-surface font-semibold text-ink ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
            >
              Закрыть
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
