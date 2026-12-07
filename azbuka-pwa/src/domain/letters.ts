export const LETTER_IDS = [
  "а", "б", "в", "г", "д", "е", "ё", "ж", "з", "и", "й", "к", "л", "м", "н",
  "о", "п", "р", "с", "т", "у", "ф", "х", "ц", "ч", "ш", "щ", "ъ", "ы", "ь", "э", "ю", "я",
] as const;

export type LetterId = (typeof LETTER_IDS)[number];

export type Letter = {
  id: LetterId;
  char: string;
  order: number;
};

export const LETTERS: readonly Letter[] = LETTER_IDS.map((id, index) => ({
  id,
  char: id,
  order: index + 1,
}));

export function isLetterId(value: string): value is LetterId {
  return (LETTER_IDS as readonly string[]).includes(value);
}

export type LetterDirection = -1 | 1;

export function getAdjacentLetterId(letterId: LetterId, direction: LetterDirection): LetterId | null {
  const index = LETTER_IDS.indexOf(letterId);
  return index === -1 ? null : (LETTER_IDS[index + direction] ?? null);
}
