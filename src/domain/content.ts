import { createDemoPack, type DemoVariant } from "./demo-pack";
import { LETTER_IDS, isLetterId, type LetterId } from "./letters";
import { describeMediaKey } from "./media-url";

export type Mode = "alphabet" | "rhyme" | "music";

export type AlphabetBinding = {
  imageKey: string;
  wordRu: string;
  letterAudioKey: string;
};

export type RhymeBinding = {
  text: string;
  audioKey: string;
};

export type MelodyBinding = {
  title: string;
  audioKey: string;
};

export type LetterContent = {
  letterId: LetterId;
  alphabet: AlphabetBinding;
  rhyme: RhymeBinding;
  melody: MelodyBinding;
};

export type ContentPack = {
  schemaVersion: 1;
  exportedAt: string;
  letters: LetterContent[];
};

export type ContentSet = {
  id: string;
  name: string;
  pack: ContentPack;
};

export type DemoSeedVersion = 1 | 2 | 3 | 4;

export type ContentLibrary = {
  schemaVersion: 1;
  activeSetId: string;
  sets: ContentSet[];
  demoSeedVersion?: DemoSeedVersion;
};

export const DEMO_SET_NAME = "Набор №2";
export const DEMO_SEED_VERSION = 4 as const;

export type ValidationResult = {
  ok: boolean;
  errors: string[];
};

export type ImportResult =
  | { ok: true; pack: ContentPack }
  | { ok: false; errors: string[] };

export const STORAGE_KEY = "kidsphone-azbuka:content-pack:v1";
export const LIBRARY_STORAGE_KEY = "kidsphone-azbuka:content-library:v1";

export const MODE_LABELS: Record<Mode, string> = {
  alphabet: "Алфавит",
  rhyme: "Стихотворение",
  music: "Музыка",
};

export const MODE_SHORT_LABELS: Record<Mode, string> = {
  alphabet: "Алфавит",
  rhyme: "Стихи",
  music: "Музыка",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readBinding(value: unknown, label: string, keys: readonly string[]): Record<string, string> {
  if (!isRecord(value)) {
    throw new Error(`${label} должен быть объектом`);
  }
  const result: Record<string, string> = {};
  for (const key of keys) {
    const field = value[key];
    if (typeof field !== "string") {
      throw new Error(`${label}.${key} должен быть строкой`);
    }
    result[key] = field;
  }
  return result;
}

export function emptyLetterContent(letterId: LetterId): LetterContent {
  return {
    letterId,
    alphabet: { imageKey: "", wordRu: "", letterAudioKey: "" },
    rhyme: { text: "", audioKey: "" },
    melody: { title: "", audioKey: "" },
  };
}

export function createEmptyPack(): ContentPack {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    letters: LETTER_IDS.map((letterId) => emptyLetterContent(letterId)),
  };
}

function createSetId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `set-${crypto.randomUUID()}`;
  }
  return `set-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function nextSetNumber(sets: readonly ContentSet[]): number {
  let highest = 0;
  for (const set of sets) {
    const match = /^Набор №(\d+)$/.exec(set.name);
    if (match) {
      highest = Math.max(highest, Number(match[1]));
    }
  }
  return highest + 1;
}

export function createSet(
  name = "Набор №1",
  pack: ContentPack = createEmptyPack(),
  id = createSetId(),
): ContentSet {
  return { id, name, pack };
}

export function createEmptyLibrary(): ContentLibrary {
  const set = createSet();
  return {
    schemaVersion: 1,
    activeSetId: set.id,
    sets: [set],
  };
}

export function getActiveSet(library: ContentLibrary): ContentSet {
  const active = library.sets.find((set) => set.id === library.activeSetId);
  return active ?? library.sets[0] ?? createSet();
}

export function addSet(library: ContentLibrary, pack?: ContentPack): ContentLibrary {
  const set = createSet(`Набор №${nextSetNumber(library.sets)}`, pack);
  return {
    ...library,
    activeSetId: set.id,
    sets: [...library.sets, set],
  };
}

function hasAnyContent(pack: ContentPack): boolean {
  return pack.letters.some((letter) => countFilledBindings(letter) > 0);
}

function isBuiltInDemoSet(set: ContentSet): boolean {
  return set.name === "Набор №1" || set.name === DEMO_SET_NAME;
}

function fillMissingDemoAssets(set: ContentSet, variant: DemoVariant): ContentSet {
  if (!isBuiltInDemoSet(set) || !hasAnyContent(set.pack)) {
    return set;
  }

  const demoPack = createDemoPack(variant);
  let changed = false;
  const letters = set.pack.letters.map((letter) => {
    const demo = getLetterContent(demoPack, letter.letterId);
    if (!demo) {
      return letter;
    }
    const currentImageKey = letter.alphabet.imageKey.trim();
    const shouldUseDemoImage = currentImageKey === "" || currentImageKey === `images/${letter.letterId}.svg`;
    const next: LetterContent = {
      ...letter,
      alphabet: {
        ...letter.alphabet,
        imageKey: shouldUseDemoImage ? demo.alphabet.imageKey : letter.alphabet.imageKey,
        letterAudioKey: letter.alphabet.letterAudioKey || demo.alphabet.letterAudioKey,
      },
      rhyme: {
        ...letter.rhyme,
        audioKey: letter.rhyme.audioKey || demo.rhyme.audioKey,
      },
      melody: {
        ...letter.melody,
        audioKey: letter.melody.audioKey || demo.melody.audioKey,
      },
    };
    if (JSON.stringify(next) !== JSON.stringify(letter)) {
      changed = true;
    }
    return next;
  });

  return changed ? { ...set, pack: { ...set.pack, letters } } : set;
}

function migrateDemoSet(set: ContentSet, variant: DemoVariant): ContentSet {
  if (!hasAnyContent(set.pack)) {
    return { ...set, pack: createDemoPack(variant) };
  }
  return fillMissingDemoAssets(set, variant);
}

export function ensureDemoSets(library: ContentLibrary): ContentLibrary {
  if (library.demoSeedVersion === DEMO_SEED_VERSION) {
    return library;
  }

  const variants: readonly DemoVariant[] = ["alternate", "primary"];
  const nextSets = library.sets.map((set, index) => (
    index < variants.length ? migrateDemoSet(set, variants[index]) : set
  ));
  const sets = nextSets.length < 2
    ? [...nextSets, createSet(DEMO_SET_NAME, createDemoPack("primary"))]
    : nextSets;

  return {
    ...library,
    sets,
    demoSeedVersion: DEMO_SEED_VERSION,
  };
}

export function setActiveSet(library: ContentLibrary, setId: string): ContentLibrary {
  if (!library.sets.some((set) => set.id === setId)) {
    return library;
  }
  return { ...library, activeSetId: setId };
}

export function renameSet(library: ContentLibrary, setId: string, name: string): ContentLibrary {
  const nextName = name.trim();
  if (!nextName || !library.sets.some((set) => set.id === setId)) {
    return library;
  }
  return {
    ...library,
    sets: library.sets.map((set) => (set.id === setId ? { ...set, name: nextName } : set)),
  };
}

export function updateActiveLetterContent(
  library: ContentLibrary,
  content: LetterContent,
): ContentLibrary {
  return {
    ...library,
    sets: library.sets.map((set) => (
      set.id === library.activeSetId
        ? { ...set, pack: updateLetterContent(set.pack, content) }
        : set
    )),
  };
}

export function validatePack(value: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(value)) {
    return { ok: false, errors: ["Набор должен быть объектом"] };
  }
  if (value.schemaVersion !== 1) {
    errors.push("Поддерживается только schemaVersion: 1");
  }
  if (!Array.isArray(value.letters)) {
    return { ok: false, errors: [...errors, "letters должен быть массивом"] };
  }
  if (value.letters.length !== LETTER_IDS.length) {
    errors.push(`Ожидается ${LETTER_IDS.length} букв, получено ${value.letters.length}`);
  }

  const seen = new Set<string>();
  const melodies = new Set<string>();

  value.letters.forEach((entry, index) => {
    if (!isRecord(entry)) {
      errors.push(`letters[${index}] должен быть объектом`);
      return;
    }

    const letterId = entry.letterId;
    if (typeof letterId !== "string" || !isLetterId(letterId)) {
      errors.push(`letters[${index}].letterId неизвестен`);
      return;
    }
    if (seen.has(letterId)) {
      errors.push(`Буква ${letterId} встречается дважды`);
    }
    seen.add(letterId);

    try {
      readBinding(entry.alphabet, `letters[${index}].alphabet`, ["imageKey", "wordRu", "letterAudioKey"]);
      readBinding(entry.rhyme, `letters[${index}].rhyme`, ["text", "audioKey"]);
      const melody = readBinding(entry.melody, `letters[${index}].melody`, ["title", "audioKey"]);
      if (melody && melody.audioKey.trim() !== "") {
        if (melodies.has(melody.audioKey)) {
          errors.push(`Мелодия ${melody.audioKey} привязана к нескольким буквам`);
        }
        melodies.add(melody.audioKey);
      }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Некорректная структура привязки");
    }
  });

  for (const letterId of LETTER_IDS) {
    if (!seen.has(letterId)) {
      errors.push(`Отсутствует буква ${letterId}`);
    }
  }

  return { ok: errors.length === 0, errors };
}

function isContentSet(value: unknown): value is ContentSet {
  if (!isRecord(value)) {
    return false;
  }
  if (typeof value.id !== "string" || value.id.trim() === "") {
    return false;
  }
  if (typeof value.name !== "string" || value.name.trim() === "") {
    return false;
  }
  return validatePack(value.pack).ok;
}

export function validateLibrary(value: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(value)) {
    return { ok: false, errors: ["Библиотека наборов должна быть объектом"] };
  }
  if (value.schemaVersion !== 1) {
    errors.push("Поддерживается только schemaVersion: 1");
  }
  if (!Array.isArray(value.sets) || value.sets.length === 0) {
    return { ok: false, errors: [...errors, "sets должен быть непустым массивом"] };
  }

  const ids = new Set<string>();
  value.sets.forEach((entry, index) => {
    if (!isContentSet(entry)) {
      errors.push(`sets[${index}] имеет некорректную структуру`);
      return;
    }
    if (ids.has(entry.id)) {
      errors.push(`Набор ${entry.id} встречается дважды`);
    }
    ids.add(entry.id);
  });

  if (typeof value.activeSetId !== "string" || !ids.has(value.activeSetId)) {
    errors.push("activeSetId не указывает на существующий набор");
  }

  return { ok: errors.length === 0, errors };
}

export function importPack(json: string): ImportResult {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { ok: false, errors: ["Файл не является корректным JSON"] };
  }

  const validation = validatePack(value);
  if (!validation.ok) {
    return { ok: false, errors: validation.errors };
  }
  return { ok: true, pack: value as ContentPack };
}

export function exportPack(pack: ContentPack): ContentPack {
  return {
    schemaVersion: 1,
    exportedAt: pack.exportedAt,
    letters: pack.letters.map((letter) => ({
      letterId: letter.letterId,
      alphabet: { ...letter.alphabet },
      rhyme: { ...letter.rhyme },
      melody: { ...letter.melody },
    })),
  };
}

export function getLetterContent(pack: ContentPack, letterId: LetterId): LetterContent | undefined {
  return pack.letters.find((letter) => letter.letterId === letterId);
}

export function updateLetterContent(pack: ContentPack, content: LetterContent): ContentPack {
  return {
    ...pack,
    letters: pack.letters.map((letter) => (letter.letterId === content.letterId ? content : letter)),
  };
}

export function countFilledBindings(content: LetterContent): number {
  let filled = 0;
  if (content.alphabet.wordRu || content.alphabet.imageKey || content.alphabet.letterAudioKey) {
    filled += 1;
  }
  if (content.rhyme.text || content.rhyme.audioKey) {
    filled += 1;
  }
  if (content.melody.title || content.melody.audioKey) {
    filled += 1;
  }
  return filled;
}

export function loadPack(): ContentPack {
  if (typeof window === "undefined") {
    return createEmptyPack();
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return createEmptyPack();
  }
  const result = importPack(raw);
  return result.ok ? result.pack : createEmptyPack();
}

export function savePack(pack: ContentPack): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(exportPack(pack)));
}

function parseLibrary(raw: string): ContentLibrary | null {
  try {
    const value = JSON.parse(raw);
    const validation = validateLibrary(value);
    return validation.ok ? value as ContentLibrary : null;
  } catch {
    return null;
  }
}

export function loadLibrary(): ContentLibrary {
  if (typeof window === "undefined") {
    return createEmptyLibrary();
  }

  const raw = window.localStorage.getItem(LIBRARY_STORAGE_KEY);
  if (raw) {
    const library = parseLibrary(raw);
    if (library) {
      const seeded = ensureDemoSets(library);
      if (seeded !== library) {
        saveLibrary(seeded);
      }
      return seeded;
    }
  }

  const legacy = window.localStorage.getItem(STORAGE_KEY);
  if (legacy) {
    const result = importPack(legacy);
    if (result.ok) {
      const set = createSet("Набор №1", result.pack);
      const library = ensureDemoSets({
        schemaVersion: 1,
        activeSetId: set.id,
        sets: [set],
      });
      saveLibrary(library);
      return library;
    }
  }

  const library = ensureDemoSets(createEmptyLibrary());
  saveLibrary(library);
  return library;
}

export function saveLibrary(library: ContentLibrary): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(library));
}

export function makeDebugResponse(content: LetterContent, mode: Mode, missingAssets: readonly string[]): string {
  const playing = mode === "alphabet" ? content.alphabet.letterAudioKey
    : mode === "rhyme" ? content.rhyme.audioKey
    : content.melody.audioKey;
  return JSON.stringify(
    {
      letterId: content.letterId,
      mode,
      wordRu: content.alphabet.wordRu,
      playing: describeMediaKey(playing),
      missingAssets: missingAssets.map(describeMediaKey),
    },
    null,
    2,
  );
}
