# Feature spec: Assets

**Версия:** 1.0
**Дата:** 2026-12-11
**Статус:** draft for human gate
**Происхождение:** derived from SPEC.md R11, contract is new
**Требует:** approval
**Связанные документы:** [specs/003-demo-content.md](./003-demo-content.md), [specs/002-pronunciation.md](./002-pronunciation.md), [specs/010-data-contracts.md](./010-data-contracts.md)

> В исходной `SPEC.md` было сказано, что иллюстрации генерируются отдельным контуром. Этого недостаточно. Здесь описан контракт, который делает ассеты проверяемыми.

## 1. Goal

Каждый ассет предсказуем по формату, стилю, правам и качеству. Любой допустимый ассет проходит один и тот же QA gate.

## 2. In scope

- Изображения слов.
- Аудио букв.
- Аудио стихов.
- Аудио мелодий.
- Ассеты произношения.
- Asset manifest.
- QA gate.
- Fallback.

## 3. Out of scope

- Видео.
- 3D-модели.
- Шрифты с закрытой лицензией.
- Внешние CDN.
- Ассеты без provenance.

## 4. Image contract

- Плоский детский стиль.
- Объект по центру, целиком, без обрезки.
- Прозрачный фон.
- 512x512 или 1024x1024.
- Без текста, watermark и лишних объектов.
- Единый стиль в наборе.
- License: CC0, public domain или owned.
- QA gate: альфа есть, bbox не по краям, нет каймы, нет мусора, объект читается.

### 4.1 Good image

- Понятный объект.
- Чистый край.
- Нейтральный фон.
- Нет лишних деталей.
- Ребенок узнает слово.

### 4.2 Bad image

- Объект обрезан.
- Текст на картинке.
- Watermark.
- Мусор по краям.
- Непонятно, что изображено.
- Другой стиль.
- Слишком темно или слишком абстрактно.

## 5. Audio contract

- Локальный файл.
- Понятная речь или мелодия.
- Нормализованная громкость.
- Без клиппинга.
- Без тишины больше 100 мс в начале и конце.
- License: own, CC0 или public domain.
- QA gate: файл существует, играет, не пустой, не обрезан.

### 5.1 Good audio

- Чистая речь.
- Ровная громкость.
- Нет шума.
- Нет обрезанного конца.

### 5.2 Bad audio

- Клиппинг.
- Шум.
- Тишина в начале.
- Обрезанный конец.
- Разная громкость в наборе.
- Чужой голос без разрешения.

## 6. Pronunciation asset contract

- Два или более 2D-состояния.
- Фронтальный ракурс.
- Нейтральный фон.
- 512x512.
- Без текста.
- Одинаковое кадрирование.
- Мягкая смена без резкого мигания.
- Fallback: статичная картинка, если ассетов нет.

## 7. Asset manifest

Каждый ассет имеет:

- `key`;
- `path`;
- `type`: image, audio, mouth;
- `license`;
- `source`;
- `hash`;
- `createdAt`;
- `qaStatus`: passed, failed, pending.

Manifest обязателен для поставки.

## 8. QA gate

Ассет не попадает в поставку, если:

- файл отсутствует;
- формат не соответствует контракту;
- размер не соответствует контракту;
- нет прозрачного фона у картинки;
- объект обрезан;
- есть текст или watermark;
- есть мусор или кайма;
- аудио не играет;
- аудио клиппит;
- нет license или source;
- hash не совпадает.

## 9. Fallback

- Missing image: placeholder и понятное сообщение.
- Missing audio: сообщение, приложение не падает.
- Corrupted asset: ассет считается missing.
- QA failed: ассет не попадает в поставку.

## 10. Acceptance criteria

| ID | AC | Метод |
|---|---|---|
| AS-01 | У каждого ассета есть license, source и hash | script |
| AS-02 | Все картинки проходят alpha/bbox/edge QA | script + visual QA |
| AS-03 | Все аудио играют и не клиппят | script + audio QA |
| AS-04 | Нет текста и watermark на картинках | visual QA |
| AS-05 | Нет ассетов без provenance | script |
| AS-06 | Missing asset показывает fallback | e2e |
| AS-07 | Manifest соответствует файлам | script |
| AS-08 | Нет внешних CDN и runtime API | code audit |

## 11. Constraints

- Только локальные файлы.
- Только разрешенные лицензии.
- Только 2D.
- Нет внешних API.
- Нет тяжелых форматов без ADR.

## 12. Open decisions

- DG-04: ручная генерация, генеративная или гибрид.
- DG-06: источник аудио.

## 13. Verification

- Asset QA script.
- Visual QA contact sheet.
- Audio QA.
- Manifest validation.
- Evidence в `.qa-evidence/<date>-assets/`.

## 14. Approval

- [ ] Human gate пройден.
- [ ] DG-04 и DG-06 закрыты.
- [ ] Asset contract approved.
- [ ] QA gate accepted.
