import { useEffect, useState } from "react";
import { audioRepo, type AudioResult } from "./domain/audio";
import {
  addSet,
  exportPack,
  getActiveSet,
  getLetterContent,
  loadLibrary,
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
import { LetterEditor } from "./components/LetterEditor";
import { ModeIndicator } from "./components/ModeIndicator";
import { PhoneShell } from "./components/PhoneShell";
import { SetSelector } from "./components/SetSelector";
import { DonateFlow } from "./components/DonateFlow";

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [device, setDevice] = useState(initialDeviceState);
  const [library, setLibrary] = useState<ContentLibrary>(() => loadLibrary());
  const [audioResult, setAudioResult] = useState<AudioResult | null>(null);
  const [notice, setNotice] = useState("");
  const [donateOpen, setDonateOpen] = useState(false);
  const activeSet = getActiveSet(library);
  const pack = activeSet.pack;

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
    const key = device.mode === "alphabet"
      ? content.alphabet.letterAudioKey
      : device.mode === "rhyme"
        ? content.rhyme.audioKey
        : content.melody.audioKey;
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
    navigate({ name: "phone" });
    setNotice("");
  }

  function handleSelectMode(mode: Mode) {
    setDevice(setMode(device, mode));
  }

  function handleSelectLetter(letterId: LetterId) {
    setDevice(selectLetter(device, letterId));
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

  function handleBackToKeypad() {
    setDevice(clearSelection(device));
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

  function handleSelectSet(setId: string) {
    const selected = library.sets.find((set) => set.id === setId);
    setLibrary((current) => {
      const next = setActiveSet(current, setId);
      saveLibrary(next);
      return next;
    });
    if (selected) {
      setNotice(`Выбран ${selected.name}`);
    }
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

  if (device.poweredOn && route.name === "phone") {
    screen = (
      <div className="space-y-4">
        <SetSelector
          activeSetId={library.activeSetId}
          onSelect={handleSelectSet}
          sets={library.sets}
        />
        <ModeIndicator mode={device.mode} onSelect={handleSelectMode} />
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate({ name: "constructor" })}
            className="min-h-[64px] rounded-2xl bg-surface px-3 font-semibold text-ink shadow-sm ring-1 ring-line transition duration-[120ms] active:scale-[0.99] active:bg-peach/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            Наборы слов
          </button>
          <button
            type="button"
            onClick={() => setDonateOpen(true)}
            className="min-h-[64px] rounded-2xl bg-sun px-3 font-semibold text-ink shadow-sm transition duration-[120ms] active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky"
          >
            Поддержать проект
          </button>
        </div>
        <Keypad letters={LETTERS} onSelect={handleSelectLetter} />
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
        onStopAudio={handleStopAudio}
        selectedLetterId={route.letterId}
      />
    ) : (
      <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
        <p className="text-xl font-bold text-ink">Буква не найдена</p>
        <button type="button" onClick={handleBackToKeypad} className="mt-4 min-h-[56px] rounded-2xl bg-sun px-6 font-semibold text-ink transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky">
          Назад
        </button>
      </div>
    );
  } else if (device.poweredOn && route.name === "constructor") {
    screen = (
      <Constructor
        activeSetId={library.activeSetId}
        onAddSet={handleAddSet}
        onBack={() => navigate({ name: "phone" })}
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
      <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
        <p className="text-xl font-bold text-ink">Буква не найдена</p>
      </div>
    );
  } else if (device.poweredOn && route.name === "notFound") {
    screen = (
      <div className="rounded-card bg-surface p-8 text-center shadow-sm ring-1 ring-line">
        <p className="text-xl font-bold text-ink">Экран не найден</p>
        <button type="button" onClick={() => navigate({ name: "phone" })} className="mt-4 min-h-[56px] rounded-2xl bg-sun px-6 font-semibold text-ink transition duration-[120ms] active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky">
          К телефону
        </button>
      </div>
    );
  }

  return (
    <PhoneShell onPowerClick={handlePower} poweredOn={device.poweredOn}>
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
