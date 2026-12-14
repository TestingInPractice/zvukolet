# TASKS: Смартфон. Азбука в стихах

**Версия:** 1.0
**Дата:** 2026-12-11
**Статус:** draft
**Тип:** декомпозиция работ
**Связанные документы:** [PLAN.md](./PLAN.md), [specs/000-product.md](./specs/000-product.md), [ACCEPTANCE.md](./ACCEPTANCE.md)

> Это не подробный implementation log. Это список работ, привязанный к спекам и Definition of Ready.

## 1. Правила

- Задача не начинается без Definition of Ready.
- Задача не закрывается без Definition of Done.
- Каждая задача ссылается на feature spec.
- Каждая задача имеет AC или явно помечена как spike.
- Spike ограничен по времени и не считается production-кодом.

## 2. Phase 0: Контракты и гейты

| ID | Задача | Зависит от | Done when |
|---|---|---|---|
| T-001 | Утвердить `CONSTITUTION.md` | - | Human gate |
| T-002 | Утвердить `specs/000-product.md` | T-001 | Human gate |
| T-003 | Закрыть DG-01 стек | T-001 | ADR-001 |
| T-004 | Закрыть DG-02 demo-контент | T-002 | Content owner назначен |
| T-005 | Закрыть DG-03 произношение | T-002 | Feature spec approved |
| T-006 | Закрыть DG-04 ассеты | T-002 | Asset contract approved |
| T-007 | Закрыть DG-05 visual reference | T-001 | `DESIGN.md` update |
| T-008 | Закрыть DG-06 аудио | T-002 | Audio policy approved |
| T-009 | Закрыть DG-07 монетизация | T-002 | Decision recorded |
| T-010 | Закрыть DG-08 библиотека наборов | T-002 | Feature spec approved или отклонена |
| T-011 | Утвердить data contracts | T-002 | Spec approved |
| T-012 | Утвердить `PLAN.md` | T-003...T-011 | Human gate |

## 3. Phase 1: Тонкий вертикальный срез

| ID | Задача | Зависит от | Done when |
|---|---|---|---|
| T-101 | Реализовать домен букв | T-011 | Unit tests pass |
| T-102 | Реализовать домен привязок | T-101 | Unit tests pass |
| T-103 | Реализовать состояние устройства | T-102 | Unit tests pass |
| T-104 | Реализовать экран включения | T-103 | E2E pass |
| T-105 | Реализовать клавиатуру 33 букв | T-104 | E2E pass |
| T-106 | Реализовать режим «Алфавит» | T-105 | E2E pass |
| T-107 | Реализовать аудио-контроллер | T-106 | Audio tests pass |
| T-108 | Добавить один demo-набор | T-106 | Content script pass |
| T-109 | Добавить offline-оболочку | T-107 | Offline E2E pass |
| T-110 | Visual QA тонкого среза | T-109 | Evidence |

## 4. Phase 2: Полный контент и библиотека

| ID | Задача | Зависит от | Done when |
|---|---|---|---|
| T-201 | Реализовать режим «Стихотворение» | T-106 | E2E pass |
| T-202 | Реализовать режим «Музыка» | T-106 | E2E pass |
| T-203 | Реализовать библиотеку наборов, если approved | T-010, T-011 | Feature AC pass |
| T-204 | Реализовать редактор привязки | T-203 | Feature AC pass |
| T-205 | Реализовать импорт | T-204 | Import AC pass |
| T-206 | Реализовать экспорт | T-204 | Export AC pass |
| T-207 | Реализовать ошибки контента | T-205 | Error AC pass |
| T-208 | Добавить второй demo-набор, если approved | T-004 | Content script pass |
| T-209 | Content QA | T-208 | Evidence |

## 5. Phase 3: Качество

| ID | Задача | Зависит от | Done when |
|---|---|---|---|
| T-301 | Реализовать произношение, если approved | T-005 | Feature AC pass |
| T-302 | Asset QA script | T-006 | Script pass |
| T-303 | Content QA script | T-004 | Script pass |
| T-304 | Visual QA всех viewport | T-209 | Evidence |
| T-305 | Accessibility QA | T-304 | Evidence |
| T-306 | Performance QA | T-304 | Evidence или accepted debt |
| T-307 | Reduced motion QA | T-304 | Evidence |

## 6. Phase 4: Приемка

| ID | Задача | Зависит от | Done when |
|---|---|---|---|
| T-401 | Заполнить `ACCEPTANCE.md` evidence | T-307 | Все MUST AC pass |
| T-402 | Пройти release checklist | T-401 | Checklist complete |
| T-403 | Human gate | T-402 | Approved |
| T-404 | Зафиксировать content lock | T-403 | `content-lock.json` |

## 7. Spikes

| ID | Вопрос | Timebox | Выход |
|---|---|---|---|
| S-001 | Какой 2D-механизм произношения лучше | 1 день | DG-03 decision |
| S-002 | Какой способ генерации ассетов дает консистентный стиль | 1 день | DG-04 decision |
| S-003 | Какой источник аудио дает чистый результат | 1 день | DG-06 decision |
| S-004 | Нужна ли библиотека наборов продукту | 1 день | DG-08 decision |

Spike не считается production-кодом и не мержится без ADR.

## 8. Feature 006: Артикуляционные упражнения (поставлено 2026-12-14)

Спека: [specs/006-articulation-exercises.md](./specs/006-articulation-exercises.md). Решение DG-09: статический контент.

| ID | Задача | Зависит от | Done when | Статус |
|---|---|---|---|---|
| T-451 | Модуль `src/domain/articulation.ts`: 33 записи + 10 разминок | DG-09 | Unit tests pass | done |
| T-452 | Маршруты `sound` и `exercises` в `router.ts` | T-451 | Unit tests pass | done |
| T-453 | Экран `#/sound/<буква>` (`SoundBoard`) | T-452 | E2E + visual QA pass | done |
| T-454 | Экран `#/exercises` (`WarmupExercises`) | T-452 | E2E pass | done |
| T-455 | Входы: кнопка «Как говорить» и «Разминка для язычка» | T-453, T-454 | E2E pass | done |
| T-456 | Удалить `pronunciation.ts` и встроенную карточку рта | T-453 | No imports remain | done |
| T-457 | QA: 393x852, 375x812, 360x800, reduced motion, audio spy | T-453...T-455 | Evidence exists | done |
| T-458 | Разминка: поле `benefit` у всех 10 упражнений + сворачиваемый блок «Что даёт для речи» в карточке | T-454 | Type-enforced поле, e2e: блок раскрывается, текст виден | done |
| T-459 | Экран-список `#/sounds` (`SoundsIndex`) + маршрут `sounds` + кнопка «Как произносить буквы» на главном; возврат из `sound` в список при входе из списка | T-452 | router.test.ts `#/sounds` pass; e2e: 33 буквы, тап открывает звук | done |
| T-460 | Двухвидовой дом: `homeView` в `App.tsx`, `showHeader` в `PhoneShell`, `fill` в `Keypad`, `.phone-screen` в `index.css`; буквы на весь экран, настройки за «Назад» | T-459 | typecheck/build pass; `home-layout-qa.cjs` pass на 360/375/393; offline `offlineHome`/`offlineSettings` pass | done |

Evidence: [docs/superpowers/qa/2026-12-14-articulation/EVIDENCE.md](./docs/superpowers/qa/2026-12-14-articulation/EVIDENCE.md).

