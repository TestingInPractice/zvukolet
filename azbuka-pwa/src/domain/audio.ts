import { describeMediaKey, resolveMediaUrl } from "./media-url";

export type AudioResult = {
  readonly attemptedKey: string;
  readonly ok: boolean;
  readonly missingAssets: readonly string[];
  readonly reason?: string;
};

let currentAudio: HTMLAudioElement | null = null;

export const audioRepo = {
  async play(audioKey: string): Promise<AudioResult> {
    if (audioKey.trim() === "") {
      return {
        attemptedKey: audioKey,
        ok: false,
        missingAssets: [],
        reason: "Аудио не назначено",
      };
    }

    audioRepo.stop();
    const audio = new Audio(resolveMediaUrl(audioKey));
    currentAudio = audio;

    try {
      await audio.play();
      return {
        attemptedKey: audioKey,
        ok: true,
        missingAssets: [],
        reason: "Аудио воспроизведено",
      };
    } catch (error) {
      if (currentAudio === audio) {
        currentAudio = null;
      }
      const errorName = error instanceof Error ? error.name : "";
      const detail = error instanceof Error && error.message ? error.message : "неизвестная ошибка";
      const reason = errorName === "NotSupportedError" || errorName === "EncodingError"
        ? `Аудиофайл не найден: ${describeMediaKey(audioKey)}`
        : `Не удалось воспроизвести аудио: ${detail}`;
      return {
        attemptedKey: audioKey,
        ok: false,
        missingAssets: [audioKey],
        reason,
      };
    }
  },

  stop(): void {
    if (!currentAudio) {
      return;
    }
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  },

  isPlaying(): boolean {
    return currentAudio !== null && !currentAudio.paused && !currentAudio.ended;
  },
};
