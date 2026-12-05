import { describe, expect, it } from "vitest";
import { LETTER_IDS, LETTERS, getAdjacentLetterId, isLetterId } from "./letters";

describe("given the Russian alphabet model", () => {
  it("then contains 33 unique letters including ё", () => {
    expect(LETTER_IDS).toHaveLength(33);
    expect(new Set(LETTER_IDS).size).toBe(33);
    expect(LETTER_IDS).toContain("ё");
  });

  it("then exposes ordered letter records", () => {
    expect(LETTERS[0]).toEqual({ id: "а", char: "а", order: 1 });
    expect(LETTERS[32]).toEqual({ id: "я", char: "я", order: 33 });
  });

  it("then rejects ids outside the fixed set", () => {
    expect(isLetterId("ё")).toBe(true);
    expect(isLetterId("a")).toBe(false);
  });
});

describe("given adjacent letter navigation", () => {
  it("then moves forward and backward through the alphabet", () => {
    expect(getAdjacentLetterId("а", 1)).toBe("б");
    expect(getAdjacentLetterId("б", -1)).toBe("а");
    expect(getAdjacentLetterId("ё", 1)).toBe("ж");
  });

  it("then stops at the alphabet edges", () => {
    expect(getAdjacentLetterId("а", -1)).toBeNull();
    expect(getAdjacentLetterId("я", 1)).toBeNull();
  });
});
