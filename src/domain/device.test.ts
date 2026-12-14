import { describe, expect, it } from "vitest";
import {
  clearSelection,
  initialDeviceState,
  nextMode,
  powerOff,
  powerOn,
  selectLetter,
  setMode,
} from "./device";

describe("given the phone device state", () => {
  it("then power on resets mode and selection", () => {
    const state = { ...initialDeviceState, poweredOn: false, mode: "music" as const, selectedLetterId: "ж" as const };

    expect(powerOn(state)).toEqual({
      poweredOn: true,
      mode: "alphabet",
      selectedLetterId: null,
      lightOn: true,
    });
  });

  it("then power off clears all active state", () => {
    const state = { ...initialDeviceState, poweredOn: true, mode: "rhyme" as const, selectedLetterId: "ж" as const, lightOn: true };

    expect(powerOff(state)).toEqual(initialDeviceState);
  });

  it("then mode switch cycles through three modes only", () => {
    let state = initialDeviceState;
    const modes: string[] = [];

    for (let index = 0; index < 4; index += 1) {
      state = nextMode(state);
      modes.push(state.mode);
    }

    expect(modes).toEqual(["rhyme", "music", "alphabet", "rhyme"]);
  });

  it("then selecting a mode sets it directly", () => {
    const state = { ...initialDeviceState, mode: "alphabet" as const };

    expect(setMode(state, "music").mode).toBe("music");
    expect(setMode(state, "rhyme").mode).toBe("rhyme");
    expect(setMode(state, "alphabet").mode).toBe("alphabet");
  });

  it("then letter selection and clear work", () => {
    const selected = selectLetter(initialDeviceState, "ё");

    expect(selected.selectedLetterId).toBe("ё");
    expect(clearSelection(selected).selectedLetterId).toBeNull();
  });
});
