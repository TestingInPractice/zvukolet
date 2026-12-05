import type { LetterId } from "./letters";
import type { Mode } from "./content";

export type DeviceState = {
  poweredOn: boolean;
  mode: Mode;
  selectedLetterId: LetterId | null;
  lightOn: boolean;
};

export const initialDeviceState: DeviceState = {
  poweredOn: false,
  mode: "alphabet",
  selectedLetterId: null,
  lightOn: false,
};

const MODE_ORDER: readonly Mode[] = ["alphabet", "rhyme", "music"];

export function powerOn(state: DeviceState): DeviceState {
  return {
    ...state,
    poweredOn: true,
    mode: "alphabet",
    selectedLetterId: null,
    lightOn: true,
  };
}

export function powerOff(state: DeviceState): DeviceState {
  return {
    ...state,
    poweredOn: false,
    mode: "alphabet",
    selectedLetterId: null,
    lightOn: false,
  };
}

export function nextMode(state: DeviceState): DeviceState {
  const index = MODE_ORDER.indexOf(state.mode);
  return {
    ...state,
    mode: MODE_ORDER[(index + 1) % MODE_ORDER.length],
  };
}

export function setMode(state: DeviceState, mode: Mode): DeviceState {
  return {
    ...state,
    mode,
  };
}

export function selectLetter(state: DeviceState, letterId: LetterId): DeviceState {
  return {
    ...state,
    selectedLetterId: letterId,
  };
}

export function clearSelection(state: DeviceState): DeviceState {
  return {
    ...state,
    selectedLetterId: null,
  };
}
