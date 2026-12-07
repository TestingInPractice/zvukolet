# QA: редактор ассетов

Дата: 2026-12-05.

## Проверено

- Chromium, viewport `1280x800`, чистый localStorage, набор `Набор №1`, буква `а`.
- В редакторе 4 поля выбора файла: картинка, звук буквы, звук стиха, звук мелодии.
- Картинка заменена на `public/images/б.svg`, звуки на `public/audio/{letter,rhyme,melody}-б.wav`.
- После сохранения в localStorage записаны data URL для всех четырёх полей.
- В режимах `Алфавит`, `Стихотворение` и `Музыка` картинка отображается, все три звука
  сообщают `Аудио воспроизведено`.
- Debug-панель показывает `встроенный файл`, без base64.
- После перезагрузки страницы буква `а` сохраняет `Ананас` и встроенную картинку.
- Ошибок console, page errors и failed requests: 0.

## Команды

```bash
bun run test
bun run typecheck
bun run build
```

Результат: 46 тестов, typecheck и build проходят.

## Проверка подпути GitHub Pages

- Сборка: `bunx vite build --base=/zvukolet/azbuka/`.
- Локальный сервер: `http://127.0.0.1:8099/zvukolet/azbuka/`.
- Заголовок, манифест, кнопка `Включить`, переход в `#/phone` и кнопка `Наборы слов` работают.
- Service worker зарегистрирован со scope `http://127.0.0.1:8099/zvukolet/azbuka/`.
- Ошибок страницы и failed requests: 0.

## Проверка путей к встроенным медиа

- Открыта буква `а` на `http://127.0.0.1:8099/zvukolet/azbuka/#/view/а`.
- Картинка загрузилась с `/zvukolet/azbuka/images/а.svg`, `naturalWidth = 150`.
- Сообщений `Картинка не найдена` и `Аудиофайл не найден` нет.
- Ошибок страницы и failed requests: 0.

## Проверка на GitHub Pages

- Буква `а` на `https://testinginpractice.github.io/zvukolet/azbuka/#/view/а`.
- Картинка загрузилась с `/zvukolet/azbuka/images/а.svg`, `naturalWidth = 150`.
- Service worker scope `/zvukolet/azbuka/`, активный кэш `kidsphone-azbuka-v4`.
- Сообщений `Картинка не найдена` и `Аудиофайл не найден` нет.
- Ошибок страницы и failed requests: 0.

## Проверка миграции

- Библиотека с `demoSeedVersion: 2` и пустыми медиаполями первой буквы.
- После перезагрузки версия стала `3`, слово `Ананас` сохранилось.
- Пустые поля заполнены встроенными `images/а.svg`, `audio/letter-а.wav`, `audio/rhyme-а.wav`, `audio/melody-а.wav`.
- Сообщений о ненайденных медиа нет.

## Evidence

`qa/20261205-asset-editor/qa-result.json` и скриншоты в той же папке.
`qa/20261205-gh-pages/qa-result.json` для проверки подпути.
`qa/20261205-media-base/qa-result.json` для проверки путей к встроенным медиа.
`qa/20261205-media-base/remote-qa-result.json` для проверки на GitHub Pages.
`qa/20261205-media-base/migration-qa-result.json` для проверки миграции.
