import { useEffect, useState, type ChangeEvent } from "react";
import {
  getLetterContent,
  importPack,
  type ContentPack,
  type ContentSet,
  type LetterContent,
} from "../domain/content";
import { LETTERS, type LetterId } from "../domain/letters";
import { SetSelector } from "./SetSelector";

type ConstructorProps = {
  pack: ContentPack;
  sets: readonly ContentSet[];
  activeSetId: string;
  onBack: () => void;
  onExport: () => void;
  onImport: (pack: ContentPack) => void;
  onAddSet: () => void;
  onRenameSet: (setId: string, name: string) => void;
  onSelectSet: (setId: string) => void;
  onOpenLetter: (letterId: LetterId) => void;
};

function getBindingLabels(content: LetterContent | undefined) {
  const word = Boolean(
    content?.alphabet.wordRu || content?.alphabet.imageKey || content?.alphabet.letterAudioKey,
  );
  const rhyme = Boolean(content?.rhyme.text || content?.rhyme.audioKey);
  const melody = Boolean(content?.melody.title || content?.melody.audioKey);
  return [
    { label: "Слово", filled: word },
    { label: "Стих", filled: rhyme },
    { label: "Музыка", filled: melody },
  ];
}

export function Constructor({
  pack,
  sets,
  activeSetId,
  onBack,
  onExport,
  onImport,
  onAddSet,
  onRenameSet,
  onSelectSet,
  onOpenLetter,
}: ConstructorProps) {
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const activeSet = sets.find((set) => set.id === activeSetId);
  const [setName, setSetName] = useState(activeSet?.name ?? "");

  useEffect(() => {
    setSetName(activeSet?.name ?? "");
  }, [activeSet?.id, activeSet?.name]);

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const json = await file.text();
      const result = importPack(json);
      if (result.ok) {
        setImportErrors([]);
        onImport(result.pack);
        return;
      }
      setImportErrors(result.errors);
    } catch (error) {
      setImportErrors([error instanceof Error ? error.message : "Не удалось прочитать файл"]);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="min-h-[56px] shrink-0 rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          ← Назад
        </button>
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Конструктор набора</h1>
          <p className="text-sm text-ink-soft">Выберите букву, чтобы заполнить или проверить привязки</p>
        </div>
      </div>

      <SetSelector
        activeSetId={activeSetId}
        onAdd={onAddSet}
        onSelect={onSelectSet}
        sets={sets}
      />

      <form
        className="rounded-card bg-surface px-4 py-3 shadow-sm ring-1 ring-line"
        onSubmit={(event) => {
          event.preventDefault();
          onRenameSet(activeSetId, setName);
        }}
      >
        <label className="text-xs uppercase tracking-wide text-ink-soft" htmlFor="set-name">
          Название набора
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="set-name"
            type="text"
            value={setName}
            maxLength={40}
            autoComplete="off"
            onChange={(event) => setSetName(event.target.value)}
            className="min-h-[48px] min-w-0 flex-1 rounded-key border border-line bg-cream px-3 text-sm font-semibold text-ink focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          />
          <button
            type="submit"
            disabled={!setName.trim() || setName.trim() === activeSet?.name}
            className="min-h-[48px] rounded-key bg-sun px-4 text-sm font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            Сохранить
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onExport}
          className="min-h-[56px] rounded-2xl bg-teal px-5 font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          Экспорт JSON
        </button>
        <label className="flex min-h-[56px] cursor-pointer items-center rounded-2xl bg-sun px-5 py-3 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus-within:ring-4 focus-within:ring-sky">
          Импорт JSON
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => void handleImportFile(event)}
          />
        </label>
      </div>

      {importErrors.length > 0 ? (
        <ul className="space-y-1 rounded-key bg-danger/10 p-3 text-sm text-danger ring-1 ring-danger/20" role="alert">
          {importErrors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {LETTERS.map((letter) => {
          const current = getLetterContent(pack, letter.id);
          const labels = getBindingLabels(current);
          const filledCount = labels.filter((label) => label.filled).length;
          return (
            <button
              key={letter.id}
              type="button"
              onClick={() => onOpenLetter(letter.id)}
              className="min-h-[112px] rounded-card bg-surface p-3 text-left shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] active:bg-peach/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
              aria-label={`Буква ${letter.char}: заполнено ${filledCount} из 3`}
            >
              <span className="block text-3xl font-extrabold text-ink">{letter.char}</span>
              <span className="mt-2 flex flex-wrap gap-1">
                {labels.map((label) => (
                  <span
                    key={label.label}
                    className={`rounded px-1.5 py-0.5 text-[10px] leading-tight ${
                      label.filled ? "bg-mint/25 text-ink" : "bg-cream text-ink-soft"
                    }`}
                  >
                    {label.label}: {label.filled ? "есть" : "нет"}
                  </span>
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
