import { useEffect, useId, useState } from "react";
import { describeMediaKey, resolveMediaUrl } from "../domain/media-url";

const MAX_ASSET_BYTES = 1_500_000;
const MAX_ASSET_LABEL = "1,5 МБ";

type AssetKind = "image" | "audio";

type AssetFieldProps = {
  kind: AssetKind;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Не удалось прочитать файл"));
      }
    };
    reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
    reader.readAsDataURL(file);
  });
}

export function AssetField({ kind, label, value, onChange }: AssetFieldProps) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const trimmed = value.trim();
  const isEmbedded = trimmed.startsWith("data:");
  const expectedType = kind === "image" ? "image/" : "audio/";

  useEffect(() => {
    setPreviewFailed(false);
  }, [value]);

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }
    setError(null);
    if (file.type && !file.type.startsWith(expectedType)) {
      setError(kind === "image" ? "Выберите файл изображения" : "Выберите аудиофайл");
      return;
    }
    if (file.size > MAX_ASSET_BYTES) {
      setError(`Файл больше ${MAX_ASSET_LABEL}. Выберите файл меньше.`);
      return;
    }
    setIsReading(true);
    try {
      onChange(await readFileAsDataUrl(file));
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Не удалось прочитать файл");
    } finally {
      setIsReading(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-ink">{label}</span>
        {trimmed !== "" ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              onChange("");
            }}
            className="min-h-[36px] rounded-key px-2 text-xs font-semibold text-danger transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            Очистить
          </button>
        ) : null}
      </div>

      {kind === "image" && trimmed !== "" ? (
        previewFailed ? (
          <p className="rounded-key bg-danger/10 p-3 text-sm text-danger ring-1 ring-danger/20">
            Не удалось показать картинку
          </p>
        ) : (
          <img
            src={resolveMediaUrl(trimmed)}
            alt={label}
            className="h-28 w-28 rounded-key border border-line bg-cream object-contain p-2"
            onError={() => setPreviewFailed(true)}
          />
        )
      ) : null}

      {kind === "audio" && trimmed !== "" ? (
        previewFailed ? (
          <p className="rounded-key bg-danger/10 p-3 text-sm text-danger ring-1 ring-danger/20">
            Не удалось открыть аудио
          </p>
        ) : (
          <audio
            controls
            preload="metadata"
            src={resolveMediaUrl(trimmed)}
            className="w-full"
            onError={() => setPreviewFailed(true)}
          />
        )
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className="flex min-h-[48px] cursor-pointer items-center rounded-key bg-sun px-4 text-sm font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.98] focus-within:ring-4 focus-within:ring-sky"
        >
          {isReading ? "Читаем..." : "Выбрать файл"}
        </label>
        <input
          id={inputId}
          type="file"
          accept={kind === "image" ? "image/*" : "audio/*"}
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void handleFile(file);
          }}
        />
        <span className="min-w-0 break-all text-xs text-ink-soft">
          {trimmed === "" ? "Файл не выбран" : isEmbedded ? describeMediaKey(trimmed) : trimmed}
        </span>
      </div>

      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <details className="rounded-key bg-cream/60 p-2">
        <summary className="cursor-pointer text-xs text-ink-soft">Указать адрес вручную</summary>
        <input
          value={isEmbedded ? "" : value}
          placeholder={isEmbedded ? "Загруженный файл" : "images/а.svg или https://..."}
          onChange={(event) => {
            setError(null);
            onChange(event.target.value);
          }}
          className="mt-2 min-h-[44px] w-full rounded-key border border-line bg-surface p-2 text-sm text-ink focus:border-sky focus:outline-none focus:ring-4 focus:ring-sky/30"
        />
      </details>
    </div>
  );
}
