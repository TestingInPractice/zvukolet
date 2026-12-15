import { describe, expect, it } from "vitest";
import {
  DEMO_SEED_VERSION,
  DEMO_SET_NAME,
  MODE_SHORT_LABELS,
  addSet,
  countFilledBindings,
  createEmptyLibrary,
  createEmptyPack,
  createSet,
  ensureDemoSets,
  exportPack,
  getActiveSet,
  getLetterContent,
  importPack,
  renameSet,
  setActiveSet,
  updateActiveLetterContent,
  updateLetterContent,
  validatePack,
} from "./content";
import { createDemoPack } from "./demo-pack";
import { LETTER_IDS } from "./letters";

describe("given compact mode labels", () => {
  it("then rhyme is shortened and all three modes stay distinct", () => {
    expect(MODE_SHORT_LABELS).toEqual({
      alphabet: "Алфавит",
      rhyme: "Стихи",
      music: "Музыка",
    });
  });
});

describe("given an empty content pack", () => {
  it("then every fixed letter has an empty binding record", () => {
    const pack = createEmptyPack();

    expect(pack.letters).toHaveLength(33);
    expect(pack.letters.map((letter) => letter.letterId)).toEqual(LETTER_IDS);
    expect(validatePack(pack).ok).toBe(true);
  });

  it("then export and import preserve the pack", () => {
    const pack = createEmptyPack();
    const imported = importPack(JSON.stringify(exportPack(pack)));

    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.pack.letters).toEqual(pack.letters);
    }
  });
});

describe("given the demo content pack", () => {
  it("then all 33 letters have an image, word, rhyme and melody", () => {
    const pack = createDemoPack();

    expect(pack.letters).toHaveLength(33);
    expect(validatePack(pack).ok).toBe(true);
    for (const letter of pack.letters) {
      expect(letter.alphabet.imageKey).not.toBe("");
      expect(letter.alphabet.wordRu).not.toBe("");
      expect(letter.alphabet.letterAudioKey).not.toBe("");
      expect(letter.rhyme.text).not.toBe("");
      expect(letter.rhyme.audioKey).not.toBe("");
      expect(letter.melody.title).not.toBe("");
      expect(letter.melody.audioKey).not.toBe("");
      expect(countFilledBindings(letter)).toBe(3);
    }
  });
});

describe("given the alternate demo content pack", () => {
  it("then all 33 letters are filled and the words differ from the primary pack", () => {
    const primary = createDemoPack();
    const alternate = createDemoPack("alternate");

    expect(validatePack(alternate).ok).toBe(true);
    expect(alternate.letters).toHaveLength(33);
    for (const letter of alternate.letters) {
      expect(countFilledBindings(letter)).toBe(3);
    }
    expect(alternate.letters[0].alphabet.wordRu).toBe("Ананас");
    expect(alternate.letters[0].alphabet.wordRu).not.toBe(primary.letters[0].alphabet.wordRu);
    expect(alternate.letters[0].alphabet.imageKey).toBe(
      "images/generated/set-1/01-pineapple.webp",
    );
    expect(primary.letters[0].alphabet.imageKey).toBe(
      "images/generated/set-2/01-watermelon.webp",
    );
  });
});

describe("given a modified content pack", () => {
  it("then rejects a duplicate non-empty melody key", () => {
    const pack = createEmptyPack();
    pack.letters[0].melody.audioKey = "audio/melody-a.mp3";
    pack.letters[1].melody.audioKey = "audio/melody-a.mp3";

    const result = validatePack(pack);

    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toContain("к нескольким буквам");
  });

  it("then rejects unknown letter ids", () => {
    const pack = createEmptyPack();
    const invalidPack = {
      ...pack,
      letters: [{ ...pack.letters[0], letterId: "a" }, ...pack.letters.slice(1)],
    };

    const result = validatePack(invalidPack);

    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toContain("неизвестен");
  });

  it("then import rejects malformed JSON", () => {
    const result = importPack("{broken");

    expect(result.ok).toBe(false);
  });

  it("then updateLetterContent changes only the target letter", () => {
    const pack = createEmptyPack();
    const target = getLetterContent(pack, "ё");
    expect(target).toBeDefined();
    if (!target) {
      return;
    }
    const updated = { ...target, alphabet: { ...target.alphabet, wordRu: "Ёлка" } };

    const next = updateLetterContent(pack, updated);

    expect(getLetterContent(next, "ё")?.alphabet.wordRu).toBe("Ёлка");
    expect(getLetterContent(next, "а")?.alphabet.wordRu).toBe("");
    expect(pack.letters[6].alphabet.wordRu).toBe("");
  });
});

describe("given a library without demo data", () => {
  it("then a one-set library gains filled first and second sets without changing the active set", () => {
    const library = createEmptyLibrary();

    const next = ensureDemoSets(library);

    expect(next.sets).toHaveLength(2);
    expect(next.sets[0].name).toBe("Набор №1");
    expect(next.sets[0].pack.letters.every((letter) => countFilledBindings(letter) === 3)).toBe(true);
    expect(next.sets[1].name).toBe(DEMO_SET_NAME);
    expect(next.sets[1].pack.letters.every((letter) => countFilledBindings(letter) === 3)).toBe(true);
    expect(next.sets[0].pack.letters[0].alphabet.wordRu).toBe("Ананас");
    expect(next.sets[1].pack.letters[0].alphabet.wordRu).toBe("Арбуз");
    expect(next.activeSetId).toBe(library.activeSetId);
    expect(next.demoSeedVersion).toBe(DEMO_SEED_VERSION);
  });

  it("then an existing empty second set is filled together with the first set", () => {
    const library = addSet(createEmptyLibrary());

    const next = ensureDemoSets(library);

    expect(next.sets[0].pack.letters.every((letter) => countFilledBindings(letter) === 3)).toBe(true);
    expect(next.sets[1].pack.letters.every((letter) => countFilledBindings(letter) === 3)).toBe(true);
  });

  it("then an existing second set with content is not overwritten", () => {
    const library = addSet(createEmptyLibrary());
    const secondSet = library.sets[1];
    const current = getLetterContent(secondSet.pack, "а");
    expect(current).toBeDefined();
    if (!current) {
      return;
    }
    const customPack = updateLetterContent(secondSet.pack, {
      ...current,
      alphabet: { ...current.alphabet, wordRu: "Мой арбуз" },
    });
    const withCustomSet = {
      ...library,
      sets: library.sets.map((set) => (
        set.id === secondSet.id ? { ...set, pack: customPack } : set
      )),
    };

    const next = ensureDemoSets(withCustomSet);

    expect(next.sets[0].pack.letters.every((letter) => countFilledBindings(letter) === 3)).toBe(true);
    expect(getLetterContent(next.sets[1].pack, "а")?.alphabet.wordRu).toBe("Мой арбуз");
    expect(next.demoSeedVersion).toBe(DEMO_SEED_VERSION);
  });

  it("then a version 1 library with an empty first set is upgraded without replacing the second set", () => {
    const library = createEmptyLibrary();
    const secondSet = createSet(DEMO_SET_NAME, createDemoPack());
    const legacy = {
      ...library,
      sets: [library.sets[0], secondSet],
      demoSeedVersion: 1 as const,
    };

    const next = ensureDemoSets(legacy);

    expect(next.sets[0].pack.letters.every((letter) => countFilledBindings(letter) === 3)).toBe(true);
    expect(next.sets[1].pack.letters).toEqual(secondSet.pack.letters);
    expect(next.demoSeedVersion).toBe(DEMO_SEED_VERSION);
  });

  it("then a version 2 built-in set with words but no assets gains demo assets", () => {
    const library = createEmptyLibrary();
    const first = getLetterContent(library.sets[0].pack, "а");
    expect(first).toBeDefined();
    if (!first) {
      return;
    }
    const wordsOnlySet = {
      ...library.sets[0],
      pack: updateLetterContent(library.sets[0].pack, {
        ...first,
        alphabet: { imageKey: "", wordRu: "Ананас", letterAudioKey: "" },
        rhyme: { text: "Ананас растет на юге.", audioKey: "" },
        melody: { title: "Мелодия «А»", audioKey: "" },
      }),
    };
    const legacy = {
      ...library,
      sets: [wordsOnlySet],
      demoSeedVersion: 2 as const,
    };

    const next = ensureDemoSets(legacy);

    expect(getLetterContent(next.sets[0].pack, "а")).toMatchObject({
      alphabet: {
        imageKey: "images/generated/set-1/01-pineapple.webp",
        wordRu: "Ананас",
        letterAudioKey: "audio/letter-а.wav",
      },
      rhyme: { text: "Ананас растет на юге.", audioKey: "audio/rhyme-а.wav" },
      melody: { title: "Мелодия «А»", audioKey: "audio/melody-а.wav" },
    });
    expect(next.demoSeedVersion).toBe(DEMO_SEED_VERSION);
  });

  it("then a version 2 custom set is not filled with demo assets", () => {
    const library = createEmptyLibrary();
    const first = getLetterContent(library.sets[0].pack, "а");
    expect(first).toBeDefined();
    if (!first) {
      return;
    }
    const customSet = {
      ...library.sets[0],
      name: "Мой набор",
      pack: updateLetterContent(library.sets[0].pack, {
        ...first,
        alphabet: { imageKey: "", wordRu: "Мой ананас", letterAudioKey: "" },
      }),
    };
    const legacy = {
      ...library,
      sets: [customSet],
      demoSeedVersion: 2 as const,
    };

    const next = ensureDemoSets(legacy);

    expect(getLetterContent(next.sets[0].pack, "а")?.alphabet.imageKey).toBe("");
    expect(getLetterContent(next.sets[0].pack, "а")?.alphabet.wordRu).toBe("Мой ананас");
    expect(next.demoSeedVersion).toBe(DEMO_SEED_VERSION);
  });

  it("then a version 3 built-in set replaces the old letter SVG with the generated image", () => {
    const library = createEmptyLibrary();
    const first = getLetterContent(library.sets[0].pack, "а");
    expect(first).toBeDefined();
    if (!first) {
      return;
    }
    const legacy = {
      ...library,
      sets: [{
        ...library.sets[0],
        pack: updateLetterContent(library.sets[0].pack, {
          ...first,
          alphabet: {
            ...first.alphabet,
            imageKey: "images/а.svg",
            wordRu: "Ананас",
          },
        }),
      }],
      demoSeedVersion: 3 as const,
    };

    const next = ensureDemoSets(legacy);

    expect(getLetterContent(next.sets[0].pack, "а")?.alphabet.imageKey).toBe(
      "images/generated/set-1/01-pineapple.webp",
    );
    expect(next.demoSeedVersion).toBe(DEMO_SEED_VERSION);
  });

  it("then a version 3 built-in set keeps a custom image path", () => {
    const library = createEmptyLibrary();
    const first = getLetterContent(library.sets[0].pack, "а");
    expect(first).toBeDefined();
    if (!first) {
      return;
    }
    const legacy = {
      ...library,
      sets: [{
        ...library.sets[0],
        pack: updateLetterContent(library.sets[0].pack, {
          ...first,
          alphabet: {
            ...first.alphabet,
            imageKey: "images/custom-pineapple.png",
            wordRu: "Ананас",
          },
        }),
      }],
      demoSeedVersion: 3 as const,
    };

    const next = ensureDemoSets(legacy);

    expect(getLetterContent(next.sets[0].pack, "а")?.alphabet.imageKey).toBe(
      "images/custom-pineapple.png",
    );
  });

  it("then a seeded library is returned unchanged on subsequent calls", () => {
    const seeded = ensureDemoSets(createEmptyLibrary());

    const next = ensureDemoSets(seeded);

    expect(next).toBe(seeded);
  });
});

describe("given a content library", () => {
  it("then it starts with one set containing all 33 letters", () => {
    const library = createEmptyLibrary();
    const set = getActiveSet(library);

    expect(library.sets).toHaveLength(1);
    expect(library.activeSetId).toBe(set.id);
    expect(set.name).toBe("Набор №1");
    expect(set.pack.letters).toHaveLength(33);
  });

  it("then adding a set creates and activates the next numbered set", () => {
    const library = createEmptyLibrary();
    const next = addSet(library);

    expect(next.sets).toHaveLength(2);
    expect(next.sets[1].name).toBe("Набор №2");
    expect(next.activeSetId).toBe(next.sets[1].id);
  });

  it("then selecting another set changes the active set", () => {
    const library = addSet(createEmptyLibrary());
    const firstSetId = library.sets[0].id;
    const next = setActiveSet(library, firstSetId);

    expect(next.activeSetId).toBe(firstSetId);
    expect(getActiveSet(next).name).toBe("Набор №1");
  });

  it("then renaming a set trims the name and changes only the target set", () => {
    const library = addSet(addSet(createEmptyLibrary()));
    const targetSetId = library.sets[1].id;

    const next = renameSet(library, targetSetId, "  Мой набор  ");

    expect(next.sets[0].name).toBe("Набор №1");
    expect(next.sets[1].name).toBe("Мой набор");
    expect(next.sets[2].name).toBe("Набор №3");
  });

  it("then blank rename keeps the library unchanged", () => {
    const library = createEmptyLibrary();
    const next = renameSet(library, library.activeSetId, "   ");

    expect(next).toEqual(library);
  });

  it("then renaming a missing set keeps the library unchanged", () => {
    const library = createEmptyLibrary();
    const next = renameSet(library, "missing-set", "Новое имя");

    expect(next).toEqual(library);
  });

  it("then updating a letter in the active set does not affect another set", () => {
    let library = createEmptyLibrary();
    const firstSetId = library.activeSetId;
    library = addSet(library);
    const secondContent = getLetterContent(getActiveSet(library).pack, "а");
    expect(secondContent).toBeDefined();
    if (!secondContent) {
      return;
    }

    library = updateActiveLetterContent(library, {
      ...secondContent,
      alphabet: { ...secondContent.alphabet, wordRu: "Арбуз из второго набора" },
    });

    const firstSet = library.sets.find((set) => set.id === firstSetId);
    const secondSet = getActiveSet(library);
    expect(firstSet).toBeDefined();
    if (!firstSet) {
      return;
    }
    expect(getLetterContent(firstSet.pack, "а")?.alphabet.wordRu).toBe("");
    expect(getLetterContent(secondSet.pack, "а")?.alphabet.wordRu).toBe("Арбуз из второго набора");
  });

  it("then importing a legacy pack adds it as a numbered set", () => {
    const legacyPack = createEmptyPack();
    legacyPack.letters[0].alphabet.wordRu = "Арбуз";
    const library = addSet(createEmptyLibrary(), legacyPack);

    expect(library.sets).toHaveLength(2);
    expect(library.sets[1].name).toBe("Набор №2");
    expect(library.activeSetId).toBe(library.sets[1].id);
    expect(getLetterContent(getActiveSet(library).pack, "а")?.alphabet.wordRu).toBe("Арбуз");
  });
});
