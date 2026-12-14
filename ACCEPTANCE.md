# ACCEPTANCE: Смартфон. Азбука в стихах

**Версия:** 1.0
**Дата:** 2026-12-11
**Статус:** draft for human gate
**Тип:** проверяемые критерии приемки
**Связанные документы:** [specs/000-product.md](./specs/000-product.md), [PLAN.md](./PLAN.md), [CONSTITUTION.md](./CONSTITUTION.md)

> AC IDs сохранены из `SPEC-2.md` v1. Формулировки нормализованы. Evidence заполняется только после реальной проверки.

## 1. Легенда

- **pending:** еще не проверено.
- **pass:** проверено, evidence есть.
- **fail:** проверено, есть дефект.
- **blocked:** нельзя проверить без решения или зависимости.

## 2. Functional acceptance

| ID | Критерий | Метод | Evidence | Статус |
|---|---|---|---|---|
| AC-101 | Приложение стартует выключенным, активна только красная кнопка | e2e | - | pending |
| AC-102 | Включение переводит в режим «Алфавит» и зажигает индикатор | e2e | - | pending |
| AC-103 | Выключение останавливает звук и деактивирует кнопки | e2e + audio spy | - | pending |
| AC-104 | После выключения и включения состояние не восстанавливается | e2e | - | pending |
| AC-105 | Ровно 33 кнопки, включая «ё», в фиксированном порядке | unit + visual | - | pending |
| AC-106 | У каждой буквы ровно одна привязка алфавита | unit | - | pending |
| AC-107 | В UI нет добавления, удаления, переименования и перестановки букв | code audit | - | pending |
| AC-108 | Переключение режимов идет по кругу: Алфавит, Стих, Музыка | e2e | - | pending |
| AC-109 | Текущий режим виден на экране | visual QA | - | pending |
| AC-110 | Переключение режима останавливает текущий звук | e2e + audio spy | - | pending |
| AC-111 | Выключение сбрасывает режим на «Алфавит» | e2e | - | pending |
| AC-112 | Нажатие буквы в «Алфавите» показывает картинку и слово | e2e | - | pending |
| AC-113 | Нажатие буквы в «Алфавите» играет звук буквы | e2e + audio spy | - | pending |
| AC-114 | Картинка соответствует слову | visual QA | - | pending |
| AC-115 | Отсутствующий ассет показывает ошибку без падения | e2e | - | pending |
| AC-116 | Нажатие буквы в «Стихе» показывает текст 2-4 строки | e2e | - | pending |
| AC-117 | Нажатие буквы в «Стихе» играет озвучку | e2e + audio spy | - | pending |
| AC-118 | Текст стиха соответствует озвучке | manual QA | - | pending |
| AC-119 | В режиме «Стих» не играет звук буквы поверх озвучки | e2e + audio spy | - | pending |
| AC-120 | Нажатие буквы в «Музыке» показывает название и играет мелодию | e2e + audio spy | - | pending |
| AC-121 | Новая мелодия останавливает предыдущую | e2e + audio spy | - | pending |
| AC-122 | В режиме «Музыка» есть остановка звука | e2e | - | pending |
| AC-123 | В режиме «Музыка» не играет звук буквы | e2e + audio spy | - | pending |
| AC-124 | Библиотека поддерживает минимум два набора, если DG-08 approved | unit + e2e | - | blocked |
| AC-125 | Активный набор сохраняется между перезагрузками | e2e | - | blocked |
| AC-126 | Создание набора добавляет ровно один набор | unit + e2e | - | blocked |
| AC-127 | Дублирование копирует привязки и создает новое имя | unit | - | blocked |
| AC-128 | Переименование отклоняет пустое и дублирующее имя | unit | - | blocked |
| AC-129 | Удаление активного набора переключает active на валидный набор | unit | - | blocked |
| AC-130 | Активный набор всегда существует | unit | - | blocked |
| AC-131 | Редактор открывается для выбранной буквы активного набора | e2e | - | pending |
| AC-132 | Редактор сохраняет картинку, слово и звук буквы | e2e | - | pending |
| AC-133 | Редактор сохраняет текст и озвучку стиха | e2e | - | pending |
| AC-134 | Редактор сохраняет название и мелодию | e2e | - | pending |
| AC-135 | Редактор показывает ошибки для невалидной привязки | e2e | - | pending |
| AC-136 | Цели касания не меньше 56 px, буквы не меньше 68 px | visual QA + script | - | pending |
| AC-137 | У интерактивных элементов есть aria-label или текст, focus visible | audit | - | pending |
| AC-138 | Контраст текста и фона не ниже WCAG AA | audit | - | pending |
| AC-139 | Приложение работает offline после первой загрузки | e2e | - | pending |
| AC-140 | Runtime не делает внешних запросов | network audit | - | pending |
| AC-141 | Перезагрузка offline сохраняет работоспособность | e2e | - | pending |
| AC-142 | «Наборы слов» открываются без удержания кнопки | e2e | - | pending |
| AC-143 | Импорт валидирует схему, 33 буквы и уникальность мелодий | unit + e2e | - | pending |
| AC-144 | Невалидный импорт не меняет текущий набор | unit + e2e | - | pending |
| AC-145 | Валидный импорт применяется атомарно согласно approved import policy | unit + e2e | - | pending |
| AC-146 | Нет 3D, WebGL и lip-sync | code audit | - | pending |
| AC-147 | Reduced motion отключает декоративные анимации | visual QA | - | pending |

## 3. Quality acceptance

| ID | Критерий | Метод | Evidence | Статус |
|---|---|---|---|---|
| QAC-01 | Demo-набор содержит 33/33 записи | script | - | blocked |
| QAC-02 | Все слова начинаются с нужной буквы | script | - | blocked |
| QAC-03 | Нет дублей слов внутри набора | script | - | blocked |
| QAC-04 | Все стихи 2-4 строки | script | - | blocked |
| QAC-05 | Все картинки изображают слова | visual QA | - | blocked |
| QAC-06 | Все аудио существуют и играют | script + e2e | - | blocked |
| QAC-07 | На картинках нет текста и watermark | visual QA | - | blocked |
| QAC-08 | Нет брендов, политики, религии и страшных образов | content QA | - | blocked |
| QAC-09 | Demo-контент покрывает все три режима | e2e | - | blocked |
| QAC-10 | Content lock создан после приемки | manual | - | blocked |
| QAC-11 | Asset manifest соответствует файлам | script | - | blocked |
| QAC-12 | У каждого ассета есть license, source и hash | script | - | blocked |
| QAC-13 | Все ассеты прошли asset QA | script + visual QA | - | blocked |
| QAC-14 | Все тексты прошли content rubric | manual QA | - | blocked |
| QAC-15 | Нет em dash и en dash в контенте | script | - | pending |
| QAC-16 | Нет emoji в контенте | script | - | pending |

## 3.1 Feature 006 acceptance (артикуляционные упражнения)

Спека: [specs/006-articulation-exercises.md](./specs/006-articulation-exercises.md). Evidence: [docs/superpowers/qa/2026-12-14-articulation/EVIDENCE.md](./docs/superpowers/qa/2026-12-14-articulation/EVIDENCE.md).

| ID | AC | Метод | Evidence | Статус |
|---|---|---|---|---|
| AE-01 | Для всех 33 букв есть запись артикуляции без дублей и пропусков | unit | articulation.test.ts: 33 уникальные записи | pass |
| AE-02 | Экран `#/sound/<буква>` показывает букву, звук, 2-4 шага и иллюстрацию рта | e2e + visual QA | E2E: «Звук [а]», шаги, SVG рта; PNG 3 ширины | pass (human spot-check pending) |
| AE-03 | Кнопка «Повторить звук» играет существующий аудиофайл буквы | e2e + audio spy | audio spy: `/audio/letter-а.wav`, 2 play, 1 pause | pass |
| AE-04 | Переход к предыдущей/следующей букве работает, крайние направления недоступны | e2e | prev disabled на «а», next ведёт на «б» | pass |
| AE-05 | `#/exercises` показывает все карточки разминок; карточка раскрывается и сворачивается | e2e | «Лошадка» раскрывается, текст движения виден | pass |
| AE-06 | Домашний экран содержит кнопку входа в разминку | e2e + visual QA | кнопка «Разминка для язычка» на главном | pass |
| AE-07 | Экран буквы содержит кнопку входа в «как говорить» | e2e | кнопка «Как говорить» на экране буквы | pass |
| AE-08 | Неизвестный маршрут и неизвестная буква дают экран «не найдено», без падения | unit + e2e | router.test.ts: `#/sound/zz` -> notFound | pass |
| AE-09 | Нет нового режима и нет изменений списка 33 букв | code audit | добавлены маршруты, не режимы; LETTER_IDS не менялся | pass |
| AE-10 | Offline: обе поверхности работают без сети | e2e | server-killed reload: power/home/sound/exercises рендерятся, jsErrors=0; `sw.js` v8 прекэширует все медиа из `sw-media.json` (264 пути), offline `mediaWarningCount=0` | pass |
| AE-11 | Reduced motion отключает декоративную анимацию рта | visual QA | reducedMotion reduce: 0 running animations | pass |
| AE-12 | Нет горизонтального скролла и перекрытий на 393x852, 375x812, 360x800 | visual QA | overflow=false на всех трёх ширинах | pass |
| AE-13 | Все интерактивные цели не меньше 56 px; у кнопок есть текст или aria-label | accessibility check | min-h-[56px], aria-label на кнопках | pass |
| AE-14 | Тексты оригинальны, без em dash, en dash и emoji | content script | articulation.test.ts: forbidden chars отсутствуют | pass |
| AE-15 | В разминке у каждой карточки есть сворачиваемый блок «Что даёт для речи» с описанием звуков | e2e + unit | e2e: блок раскрывается, текст виден, `detailsOpen=true`; 10/10 упражнений имеют `benefit` | pass |
| AE-16 | Отдельный экран-список `#/sounds` со всеми 33 буквами; тап открывает экран произношения; вход с главного | e2e | e2e: 33 кнопки в сетке 4 колонки, «Звук [а]», без overflow; кнопка «Как произносить буквы» на главном; router.test.ts `#/sounds` | pass |
| AE-17 | Включённый дом показывает крупную клавиатуру всех 33 букв на весь экран (заголовок скрыт, edge-to-edge); «Назад» ведёт в настройки, «Показать буквы» возвращает; тайлы не меньше 56 px | e2e + visual QA | `home-layout-qa.cjs`: 33 кнопки, тайлы 80-88 px по ширине и 67-72 px по высоте, стиль варианта 3 (фото с отступом ~55-60 px вписывается в тайл, буква в углу 20 px в кружке 36 px), заголовок скрыт, overflow 0 на 360/375/393, настройки открываются и закрываются; offline-прогон `offlineHome` + `offlineSettings` | pass |

## 4. Traceability

- FR-01: AC-101, AC-102, AC-103, AC-104, AC-111
- FR-02: AC-105, AC-106, AC-107
- FR-03: AC-108, AC-109, AC-110, AC-111
- FR-04: AC-112, AC-113, AC-114, AC-115
- FR-05: AC-116, AC-117, AC-118, AC-119
- FR-06: AC-120, AC-121, AC-122, AC-123
- FR-07: AC-124...AC-130
- FR-08: AC-131...AC-135
- FR-09: QAC-13, QAC-15, QAC-16
- FR-10: AC-136, AC-137, AC-138
- FR-11: AC-139, AC-140, AC-141
- FR-12: AC-142
- FR-13: QAC-01...QAC-10
- FR-14: AC-143, AC-144, AC-145
- FR-15: AC-115
- FR-16: AC-103, AC-111
- FR-17: QAC-11, QAC-12
- FR-18: QAC-14

## 5. Evidence format

Каждый evidence:

- команда или ручное действие;
- что наблюдалось;
- почему этого достаточно;
- путь к артефакту;
- что вырезано или замазано.

Путь: `.qa-evidence/<YYYYMMDD>-<slug>/`.

## 6. Gate

Приемка невозможна, пока:

- [ ] Все MUST AC pass.
- [ ] Все QAC pass.
- [ ] Все blocked AC закрыты или удалены из scope.
- [ ] Evidence существует.
- [ ] `CONSTITUTION.md` и product spec актуальны.
