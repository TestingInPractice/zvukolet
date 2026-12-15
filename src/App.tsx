import { useEffect, useState } from "react";
import { audioRepo, type AudioResult } from "./domain/audio";
import {
  addSet,
  exportPack,
  getActiveSet,
  getLetterContent,
  loadLibrary,
  MODE_SHORT_LABELS,
  renameSet,
  saveLibrary,
  setActiveSet,
  updateActiveLetterContent,
  type ContentLibrary,
  type ContentPack,
  type LetterContent,
  type Mode,
} from "./domain/content";
import {
  clearSelection,
  initialDeviceState,
  powerOff,
  powerOn,
  selectLetter,
  setMode,
} from "./domain/device";
import { LETTERS, getAdjacentLetterId, type LetterDirection, type LetterId } from "./domain/letters";
import { parseHash, routeAfterHashChange, routeToHash, type Route } from "./domain/router";
import { Constructor } from "./components/Constructor";
import { ContentPanel } from "./components/ContentPanel";
import { Keypad } from "./components/Keypad";
import { HomeControls } from "./components/HomeControls";
import { LetterEditor } from "./components/LetterEditor";
import { PhoneShell } from "./components/PhoneShell";
import { PrimaryActions } from "./components/PrimaryActions";
import { SettingsPanel } from "./components/SettingsPanel";
import { SoundBoard } from "./components/SoundBoard";
import { SoundsIndex } from "./components/SoundsIndex";
import { WarmupExercises } from "./components/WarmupExercises";
import { DonateFlow } from "./components/DonateFlow";

function getAudioKey(content: LetterContent, mode: Mode): string {
  if (mode === "alphabet") {
    return content.alphabet.letterAudioKey;
  }
  if (mode === "rhyme") {
    return content.rhyme.audioKey;
  }
  return content.melody.audioKey;
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [device, setDevice] = useState(initialDeviceState);
  const [library, setLibrary] = useState<ContentLibrary>(() => loadLibrary());
  const [audioResult, setAudioResult] = useState<AudioResult | null>(null);
  const [notice, setNotice] = useState("");
  const [donateOpen, setDonateOpen] = useState(false);
  const [soundReturn, setSoundReturn] = useState<"view" | "sounds">("view");
  const [homeView, setHomeView] = useState<"keypad" | "home" | "settings">("home");
  const activeSet = getActiveSet(library);
  const pack = activeSet.pack;
  const keypadLetters = LETTERS.map((letter) => ({
    ...letter,
    imageKey: getLetterContent(pack, letter.id)?.alphabet.imageKey ?? "",
  }));

  useEffect(() => {
    const onHashChange = () => {
      setRoute((current) => routeAfterHashChange(current, window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    let ignore = false;
    if (route.name !== "view" || !device.poweredOn) {
      audioRepo.stop();
      setAudioResult(null);
      return () => {
        ignore = true;
      };
    }
    const content = getLetterContent(pack, route.letterId);
    if (!content) {
      audioRepo.stop();
      setAudioResult(null);
      return () => {
        ignore = true;
      };
    }
    const key = getAudioKey(content, device.mode);
    setAudioResult(null);
    void audioRepo.play(key).then((result) => {
      if (!ignore) {
        setAudioResult(result);
      }
    });
    return () => {
      ignore = true;
    };
  }, [device.mode, device.poweredOn, pack, route]);

  function navigate(next: Route) {
    const hash = routeToHash(next);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(next);
  }

  function handlePower() {
    if (device.poweredOn) {
      setDevice(powerOff(device));
      navigate({ name: "off" });
      setNotice("");
      return;
    }
    setDevice(powerOn(device));
    setHomeView("home");
    navigate({ name: "phone" });
    setNotice("");
  }

  function handleSelectMode(mode: Mode) {
    setDevice(setMode(device, mode));
  }

  function handleSelectLetter(letterId: LetterId) {
    setDevice(selectLetter(device, letterId));
    setHomeView("keypad");
    navigate({ name: "view", letterId });
  }

  function handleNavigateLetter(direction: LetterDirection) {
    if (route.name !== "view") {
      return;
    }
    const nextLetterId = getAdjacentLetterId(route.letterId, direction);
    if (nextLetterId) {
      handleSelectLetter(nextLetterId);
    }
  }

  function handleOpenSound() {
    if (route.name !== "view") {
      return;
    }
    setSoundReturn("view");
    navigate({ name: "sound", letterId: route.letterId });
  }

  function handleOpenSoundFromIndex(letterId: LetterId) {
    setSoundReturn("sounds");
    navigate({ name: "sound", letterId });
  }

  function handleNavigateSound(direction: LetterDirection) {
    if (route.name !== "sound") {
      return;
    }
    const nextLetterId = getAdjacentLetterId(route.letterId, direction);
    if (nextLetterId) {
      navigate({ name: "sound", letterId: nextLetterId });
    }
  }

  function handleBackToKeypad() {
    setDevice(clearSelection(device));
    setHomeView("keypad");
    navigate({ name: "phone" });
  }

  function handleBackToHome() {
    setDevice(clearSelection(device));
    setHomeView("home");
    navigate({ name: "phone" });
  }

  function handleBackToSettings() {
    setHomeView("settings");
    navigate({ name: "phone" });
  }

  function handleOpenSettings() {
    setHomeView("settings");
    navigate({ name: "phone" });
  }

  function handleStopAudio() {
    audioRepo.stop();
    setAudioResult({
      attemptedKey: "",
      ok: false,
      missingAssets: [],
      reason: "Воспроизведение остановлено",
    });
  }

  function handleReplayAudio() {
    if (!device.poweredOn || route.name !== "view") {
      return;
    }
    const content = getLetterContent(pack, route.letterId);
    if (!content) {
      return;
    }
    void audioRepo.play(getAudioKey(content, device.mode)).then(setAudioResult);
  }

  function handleSelectSet(setId: string) {
    setLibrary((current) => {
      const next = setActiveSet(current, setId);
      saveLibrary(next);
      return next;
    });
  }

  function handleAddSet() {
    setLibrary((current) => {
      const next = addSet(current);
      saveLibrary(next);
      return next;
    });
    setNotice("Создан новый набор");
  }

  function handleRenameSet(setId: string, name: string) {
    const nextName = name.trim();
    if (!nextName) {
      setNotice("Название набора не может быть пустым");
      return;
    }
    setLibrary((current) => {
      const next = renameSet(current, setId, nextName);
      saveLibrary(next);
      return next;
    });
    setNotice("Набор переименован");
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(exportPack(pack), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kidsphone-azbuka-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Набор экспортирован в JSON");
  }

  function handleImport(nextPack: ContentPack) {
    setLibrary((current) => {
      const next = addSet(current, nextPack);
      saveLibrary(next);
      return next;
    });
    setNotice("Набор добавлен из JSON");
  }

  function handleSaveLetter(content: LetterContent) {
    const next = updateActiveLetterContent(library, content);
    try {
      saveLibrary(next);
    } catch (error) {
      const isQuotaError = error instanceof DOMException && error.name === "QuotaExceededError";
      setNotice(
        isQuotaError
          ? "Не хватает места в браузере. Удалите загруженные файлы или выберите файлы меньше."
          : "Не удалось сохранить изменения",
      );
      return;
    }
    setLibrary(next);
    navigate({ name: "constructor" });
    setNotice("Привязки сохранены");
  }

  let screen = (
    <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
      <p className="text-2xl font-bold text-ink">Телефон выключен</p>
      <p className="mt-2 text-ink-soft">Нажмите красную кнопку, чтобы открыть азбуку</p>
    </div>
  );

  if (device.poweredOn && route.name === "phone" && homeView === "keypad") {
    screen = (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <div className="flex shrink-0 items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={handleBackToHome}
            aria-label="Назад"
            className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            ← Назад
          </button>
          <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink-soft ring-1 ring-line">
            {MODE_SHORT_LABELS[device.mode]}
          </span>
        </div>
        <div className="min-h-0 flex-1 px-2">
          <Keypad letters={keypadLetters} onSelect={handleSelectLetter} fill />
        </div>
      </div>
    );
  } else if (device.poweredOn && route.name === "phone" && homeView === "settings") {
    screen = (
      <SettingsPanel
        onBack={handleBackToHome}
        onOpenConstructor={() => navigate({ name: "constructor" })}
      />
    );
  } else if (device.poweredOn && route.name === "phone") {
    screen = (
      <div className="space-y-4">
        <HomeControls
          activeSetId={library.activeSetId}
          mode={device.mode}
          onSelectMode={handleSelectMode}
          onSelectSet={handleSelectSet}
          sets={library.sets}
        />
        <PrimaryActions
          onOpenLetters={() => setHomeView("keypad")}
          onOpenSounds={() => navigate({ name: "sounds" })}
          onOpenWarmup={() => navigate({ name: "exercises" })}
        />
      </div>
    );
  } else if (device.poweredOn && route.name === "view") {
    const content = getLetterContent(pack, route.letterId);
    screen = content ? (
      <ContentPanel
        key={`${route.letterId}:${device.mode}`}
        audioResult={audioResult}
        content={content}
        mode={device.mode}
        onBack={handleBackToKeypad}
        onNavigateLetter={handleNavigateLetter}
        onOpenSound={handleOpenSound}
        onReplayAudio={handleReplayAudio}
        onStopAudio={handleStopAudio}
        selectedLetterId={route.letterId}
      />
    ) : (
      <div className="space-y-4">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Назад"
            onClick={handleBackToKeypad}
            className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            ← Назад
          </button>
        </div>
        <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
          <p className="text-xl font-bold text-ink">Буква не найдена</p>
        </div>
      </div>
    );
  } else if (device.poweredOn && route.name === "sound") {
    screen = (
      <SoundBoard
        key={route.letterId}
        letterId={route.letterId}
        onBack={() =>
          soundReturn === "sounds"
            ? navigate({ name: "sounds" })
            : navigate({ name: "view", letterId: route.letterId })
        }
        onNavigateLetter={handleNavigateSound}
      />
    );
  } else if (device.poweredOn && route.name === "sounds") {
    screen = (
      <SoundsIndex
        onBack={handleBackToHome}
        onSelectLetter={handleOpenSoundFromIndex}
      />
    );
  } else if (device.poweredOn && route.name === "exercises") {
    screen = <WarmupExercises onBack={handleBackToHome} />;
  } else if (device.poweredOn && route.name === "constructor") {
    screen = (
      <Constructor
        activeSetId={library.activeSetId}
        onAddSet={handleAddSet}
        onBack={handleBackToSettings}
        onExport={handleExport}
        onImport={handleImport}
        onOpenLetter={(letterId) => navigate({ name: "editor", letterId })}
        onRenameSet={handleRenameSet}
        onSelectSet={handleSelectSet}
        pack={pack}
        sets={library.sets}
      />
    );
  } else if (device.poweredOn && route.name === "editor") {
    const content = getLetterContent(pack, route.letterId);
    screen = content ? (
      <LetterEditor
        key={route.letterId}
        content={content}
        onBack={() => navigate({ name: "constructor" })}
        onSave={handleSaveLetter}
      />
    ) : (
      <div className="space-y-4">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Назад"
            onClick={() => navigate({ name: "constructor" })}
            className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            ← Назад
          </button>
        </div>
        <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
          <p className="text-xl font-bold text-ink">Буква не найдена</p>
        </div>
      </div>
    );
  } else if (device.poweredOn && route.name === "notFound") {
    screen = (
      <div className="space-y-4">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Назад"
            onClick={handleBackToHome}
            className="min-h-[56px] rounded-2xl bg-surface px-4 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            ← Назад
          </button>
        </div>
        <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
          <p className="text-xl font-bold text-ink">Экран не найден</p>
        </div>
      </div>
    );
  }

  const keypadFullScreen = device.poweredOn && route.name === "phone" && homeView === "keypad";

  return (
    <PhoneShell
      onPowerClick={handlePower}
      onSettingsClick={device.poweredOn ? handleOpenSettings : undefined}
      onSupportClick={() => setDonateOpen(true)}
      poweredOn={device.poweredOn}
      showHeader={!keypadFullScreen}
      fullBleed={keypadFullScreen}
    >
      {notice && (
        <p
          key={notice}
          role="status"
          aria-live="polite"
          className="notice-flash mb-3 rounded-2xl bg-surface/90 p-3 text-sm font-semibold text-ink ring-1 ring-line"
        >
          {notice}
        </p>
      )}
      {screen}
      {donateOpen && <DonateFlow onClose={() => setDonateOpen(false)} />}
    </PhoneShell>
  );
}
