import { ARTICULATION_SOURCES, MEDIA_SOURCES_NOTE, SOURCES_RIGHTS_NOTE, WARMUP_SOURCES_NOTE } from "../domain/sources";

type SourcesPanelProps = {
  variant: "letter" | "warmup";
};

export function SourcesPanel({ variant }: SourcesPanelProps) {
  const scopeNote = variant === "letter" ? MEDIA_SOURCES_NOTE : WARMUP_SOURCES_NOTE;
  return (
    <details className="rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
      <summary className="cursor-pointer text-sm font-semibold text-ink-soft">Информация (откуда взято)</summary>
      <div className="mt-3 space-y-3 text-sm text-ink">
        <p>{SOURCES_RIGHTS_NOTE}</p>
        <p className="text-ink-soft">{scopeNote}</p>
        {ARTICULATION_SOURCES.map((group) => (
          <div key={group.heading}>
            <p className="font-semibold text-ink-soft">{group.heading}</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              {group.items.map((item) => (
                <li key={item.url}>
                  <a
                    className="underline decoration-line underline-offset-2"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
