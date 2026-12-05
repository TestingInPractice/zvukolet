import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { audioRepo } from "./audio";

class FakeAudio {
  static instances: FakeAudio[] = [];
  static nextPlayError: Error | null = null;

  src: string;
  paused = true;
  currentTime = 0;
  ended = false;
  private playResult: Promise<void>;

  constructor(src: string) {
    this.src = src;
    FakeAudio.instances.push(this);
    this.playResult = FakeAudio.nextPlayError
      ? Promise.reject(FakeAudio.nextPlayError)
      : Promise.resolve();
    FakeAudio.nextPlayError = null;
  }

  play(): Promise<void> {
    this.paused = false;
    return this.playResult;
  }

  pause(): void {
    this.paused = true;
  }
}

const originalAudioDescriptor = Object.getOwnPropertyDescriptor(globalThis, "Audio");

describe("audioRepo", () => {
  beforeEach(() => {
    audioRepo.stop();
    FakeAudio.instances = [];
    FakeAudio.nextPlayError = null;
    Object.defineProperty(globalThis, "Audio", {
      value: FakeAudio,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    audioRepo.stop();
    if (originalAudioDescriptor) {
      Object.defineProperty(globalThis, "Audio", originalAudioDescriptor);
      return;
    }
    Reflect.deleteProperty(globalThis, "Audio");
  });

  it("returns a no-audio reason when nothing is bound", async () => {
    // given
    // when
    const result = await audioRepo.play("");
    // then
    expect(result.ok).toBe(false);
    expect(result.missingAssets).toEqual([]);
    expect(result.reason).toBe("Аудио не назначено");
    expect(FakeAudio.instances).toHaveLength(0);
  });

  it("plays a real Audio object and stops it", async () => {
    // given
    // when
    const result = await audioRepo.play("audio/tone-c.wav");
    // then
    expect(result.ok).toBe(true);
    expect(FakeAudio.instances).toHaveLength(1);
    expect(FakeAudio.instances[0]?.src).toBe("/audio/tone-c.wav");
    expect(audioRepo.isPlaying()).toBe(true);
    audioRepo.stop();
    expect(audioRepo.isPlaying()).toBe(false);
    expect(FakeAudio.instances[0]?.paused).toBe(true);
  });

  it("reports decode failures as missing assets with a reason", async () => {
    // given
    FakeAudio.nextPlayError = new Error("decode failed");
    // when
    const result = await audioRepo.play("audio/tone-a.wav");
    // then
    expect(result.ok).toBe(false);
    expect(result.missingAssets).toContain("audio/tone-a.wav");
    expect(result.reason).toContain("decode failed");
  });
});
