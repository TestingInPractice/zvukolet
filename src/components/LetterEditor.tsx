import { useState } from "react";
import type { LetterContent } from "../domain/content";
import { LETTERS } from "../domain/letters";
import { AssetField } from "./AssetField";

type LetterEditorProps = {
  content: LetterContent;
  onBack: () => void;
  onSave: (content: LetterContent) => void;
};

export function LetterEditor({ content, onBack, onSave }: LetterEditorProps) {
  const [draft, setDraft] = useState(content);
  const letter = LETTERS.find((item) => item.id === content.letterId);
  const { alphabet: word, rhyme, melody } = draft;

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="min-h-[56px] shrink-0 rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          ← Назад
        </button>
        <h1 className="text-3xl font-extrabold text-ink">Буква {letter?.char ?? content.letterId}</h1>
      </div>

      <fieldset className="space-y-3 rounded-card bg-surface p-4 shadow-sm ring-1 ring-line">
        <legend className="font-semibold text-ink">Слово</legend>
        <label className="block text-sm font-medium text-ink">
          Слово
          <input
            value={word.wordRu}
            onChange={(event) =>
              setDraft({
                ...draft,
                alphabet: { ...word, wordRu: event.target.value },
              })
            }
            className="mt-1 min-h-[56px] w-full rounded-key border border-line bg-surface p-3 text-base text-ink focus:border-sky focus:outline-none focus:ring-4 focus:ring-sky/30"
          />
        </label>
        <AssetField
          kind="image"
          label="Картинка"
          value={word.imageKey}
          onChange={(imageKey) =>
            setDraft({
              ...draft,
              alphabet: { ...word, imageKey },
            })
          }
        />
        <AssetField
          kind="audio"
          label="Звук буквы"
          value={word.letterAudioKey}
          onChange={(letterAudioKey) =>
            setDraft({
              ...draft,
              alphabet: { ...word, letterAudioKey },
            })
          }
        />
      </fieldset>

      <fieldset className="space-y-3 rounded-card bg-surface p-4 shadow-sm ring-1 ring-line">
        <legend className="font-semibold text-ink">Стих</legend>
        <label className="block text-sm font-medium text-ink">
          Текст стиха
          <textarea
            value={rhyme.text}
            onChange={(event) =>
              setDraft({
                ...draft,
                rhyme: { ...rhyme, text: event.target.value },
              })
            }
            className="mt-1 min-h-[112px] w-full rounded-key border border-line bg-surface p-3 text-base text-ink focus:border-sky focus:outline-none focus:ring-4 focus:ring-sky/30"
          />
        </label>
        <AssetField
          kind="audio"
          label="Звук стиха"
          value={rhyme.audioKey}
          onChange={(audioKey) =>
            setDraft({
              ...draft,
              rhyme: { ...rhyme, audioKey },
            })
          }
        />
      </fieldset>

      <fieldset className="space-y-3 rounded-card bg-surface p-4 shadow-sm ring-1 ring-line">
        <legend className="font-semibold text-ink">Музыка</legend>
        <label className="block text-sm font-medium text-ink">
          Название
          <input
            value={melody.title}
            onChange={(event) =>
              setDraft({
                ...draft,
                melody: { ...melody, title: event.target.value },
              })
            }
            className="mt-1 min-h-[56px] w-full rounded-key border border-line bg-surface p-3 text-base text-ink focus:border-sky focus:outline-none focus:ring-4 focus:ring-sky/30"
          />
        </label>
        <AssetField
          kind="audio"
          label="Звук мелодии"
          value={melody.audioKey}
          onChange={(audioKey) =>
            setDraft({
              ...draft,
              melody: { ...melody, audioKey },
            })
          }
        />
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setDraft(content)}
          className="min-h-[56px] rounded-2xl bg-surface px-6 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          Отменить
        </button>
        <button
          type="submit"
          className="min-h-[56px] rounded-2xl bg-teal px-6 font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
        >
          Сохранить
        </button>
      </div>
    </form>
  );
}
