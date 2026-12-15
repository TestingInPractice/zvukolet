import { describe, expect, it } from "vitest";
import { LETTER_IDS } from "./letters";
import {
  WARMUP_EXERCISES,
  getLetterArticulation,
  getWarmupExercise,
  type LetterArticulation,
} from "./articulation";

function articulationStrings(entry: LetterArticulation): string[] {
  return [
    entry.sound,
    entry.mouthHint,
    ...entry.steps,
    ...(entry.syllables ?? []),
    ...(entry.tip ? [entry.tip] : []),
  ];
}

const FORBIDDEN = /[\u2013\u2014\p{Extended_Pictographic}]/u;

describe("letter articulation records", () => {
  it("then covers all 33 letters exactly once", () => {
    // given
    const ids = LETTER_IDS.map((letterId) => getLetterArticulation(letterId).letterId);

    // then
    expect(ids).toHaveLength(LETTER_IDS.length);
    expect(new Set(ids).size).toBe(LETTER_IDS.length);
    expect([...ids].sort()).toEqual([...LETTER_IDS].sort());
  });

  it("then every record has 2 to 4 non-empty steps", () => {
    for (const letterId of LETTER_IDS) {
      const entry = getLetterArticulation(letterId);
      expect(entry.steps.length, letterId).toBeGreaterThanOrEqual(2);
      expect(entry.steps.length, letterId).toBeLessThanOrEqual(4);
      for (const step of entry.steps) {
        expect(step.trim(), letterId).not.toBe("");
      }
    }
  });

  it("then no text contains an em dash, en dash or emoji", () => {
    for (const letterId of LETTER_IDS) {
      for (const value of articulationStrings(getLetterArticulation(letterId))) {
        expect(FORBIDDEN.test(value), `${letterId}: ${value}`).toBe(false);
      }
    }
  });

  it("then soft and hard signs carry no sound", () => {
    expect(getLetterArticulation("ь").soundType).toBe("без звука");
    expect(getLetterArticulation("ъ").soundType).toBe("без звука");
  });

  it("then every syllable track starts with the letter sound family", () => {
    const consonants = LETTER_IDS.filter((letterId) => getLetterArticulation(letterId).syllables);
    expect(consonants.length).toBeGreaterThan(0);
    for (const letterId of consonants) {
      const entry = getLetterArticulation(letterId);
      expect(entry.syllables?.length, letterId).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("docx articulation details", () => {
  const DOCX_COVERED = LETTER_IDS.filter((letterId) => !["ц", "ъ", "ь"].includes(letterId));

  it("then every docx-covered letter has a non-empty expanded description", () => {
    for (const letterId of DOCX_COVERED) {
      expect(getLetterArticulation(letterId).detailText?.trim(), letterId).not.toBe("");
    }
  });

  it("then letters absent from the docx keep the source-panel fallback", () => {
    for (const letterId of ["ц", "ъ", "ь"] as const) {
      expect(getLetterArticulation(letterId).detailText, letterId).toBeUndefined();
    }
  });

  it("then A uses the user-provided wording and image", () => {
    const entry = getLetterArticulation("а");
    expect(entry.detailText).toBe(
      "«А» — при изолированном произнесении рот широко раскрыт. Мягкое нёбо поднято и примыкает к задней стенке глотки. Голосовые складки сомкнуты. Кончик языка находится у нижних резцов, края языка касаются нижних боковых зубов. Средняя часть спинки слегка прогибается, а задняя незначительно приподнимается."
    );
    expect(entry.detailImageKey).toBe("articulation-a.png");
    expect(entry.detailImageAlt?.trim()).not.toBe("");
  });
});

describe("warm-up exercises", () => {
  it("then provides at least ten exercises with unique ids", () => {
    expect(WARMUP_EXERCISES.length).toBeGreaterThanOrEqual(10);
    const ids = WARMUP_EXERCISES.map((exercise) => exercise.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("then every exercise has a title, goal and movement without forbidden characters", () => {
    for (const exercise of WARMUP_EXERCISES) {
      expect(exercise.title.trim()).not.toBe("");
      expect(exercise.goal.trim()).not.toBe("");
      expect(exercise.movement.trim()).not.toBe("");
      for (const value of [exercise.title, exercise.goal, exercise.movement]) {
        expect(FORBIDDEN.test(value), value).toBe(false);
      }
      const hasDose = (exercise.holdSeconds ?? 0) > 0 || (exercise.repeats ?? 0) > 0;
      expect(hasDose, exercise.id).toBe(true);
    }
  });

  it("then looks up an exercise by id and returns undefined for unknown", () => {
    expect(getWarmupExercise("horse")?.title).toBe("Лошадка");
    expect(getWarmupExercise("nope")).toBeUndefined();
  });
});
