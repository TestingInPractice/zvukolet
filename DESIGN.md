# DESIGN.md - KidsPhoneAzbuka

## 0. Research Log
- User reference: local Godot project `/Users/halapinvv/Documents/Agents/azbuka`. It is the concrete visual contract for this pass.
- Extracted source evidence: `azbuka-src/addons/theme_manager.gd`, `azbuka-src/ui/app_theme.tres`, `azbuka-src/project.godot`, `azbuka-src/ui/main_menu/main_menu.tscn`, `azbuka-src/ui/games/azbuka/azbuka.tscn`, `azbuka-src/ui/games/azbuka/letter_card.tscn`, `azbuka-src/ui/games/guess_picture/guess_picture.tscn`.
- Layout grammar: full-anchored backgrounds, centered content columns, white rounded cards, large letter or word display, wide primary buttons, compact secondary controls, clear separation between title, content and actions.
- Web translation: Godot design surface is 1080x2340 with `canvas_items` and `expand`. The web app uses a fluid column with a 393x852 iPhone target. Sizes are translated to CSS proportions, not copied as pixels.
- Lazyweb real-product screens: skipped because the user supplied a concrete local reference.
- Imagen concept drafts: skipped because no image generation is part of this pass.

## 1. Color Roles
- `cream`: `#F5F0E8`. Page background. Left background from azbuka light theme.
- `surface`: `#FFFFFF`. Cards, keys, inputs. Right card background from azbuka theme.
- `ink`: `#2D2D2D`. Primary text and dark debug surface. Left text from azbuka theme.
- `ink-soft`: `#444444`. Secondary text, muted labels.
- `line`: `#E4DCCF`. Borders and dividers derived from cream and ink for a warm edge.
- `teal`: `#4ECDC4`. Primary action and back action. Left button from azbuka theme.
- `sky`: `#45B7D1`. Alternate accent and focus ring. Left blue accent from azbuka theme.
- `coral`: `#FF6B6B`. Power button and error emphasis. Left red accent from azbuka theme.
- `mint`: `#96CEB4`. Pressed keys and filled badges. Left green accent from azbuka theme.
- `peach`: `#E8A87C`. Secondary warm accent. Left orange accent from azbuka theme.
- `sun`: `#FFD93D`. Mode switch, import control and active modeChip. Left yellow accent from azbuka theme.
- `success`: `#43A047`. Positive state text.
- `danger`: `#E53935`. Negative state text.

## 2. Typography
- Font stack: `-apple-system`, `BlinkMacSystemFont`, `Noto Sans`, `Segoe UI`, `sans-serif`.
- App title: `text-2xl font-extrabold tracking-tight`.
- Screen title: `text-2xl font-extrabold text-ink`.
- Selected letter: `text-[clamp(4.5rem,22vw,7rem)] font-extrabold leading-none`.
- Letter keys: `text-3xl font-bold`.
- Primary home actions: `text-lg font-semibold`, left aligned.
- Body copy: `text-xl` to `text-2xl`, `font-semibold` for the active word, rhyme or melody.
- Labels and status: `text-xs uppercase tracking-wide` for compact card labels, `text-sm` for chips and status.

## 2.1 Compact Home
- The home screen has one title `Телефон` and one visible `Режим` label.
- Set chips and short mode chips share one card. Mode labels are `Алфавит`, `Стихи`, `Музыка`.
- The header holds three controls in order: settings gear, support heart, power button.
- The primary actions are exactly three full width buttons: `Разминка для язычка`, `Как произносить буквы`, `Показать буквы`.
- Word set editing lives behind the settings gear and the `Наборы слов` entry.

## 3. Spacing and Radii
- Page shell: fluid width, `max-w-[393px]`, centered on wide screens.
- Safe area: `viewport-fit=cover` plus CSS variables `--safe-top`, `--safe-right`, `--safe-bottom`, `--safe-left`. Shell padding adds 1rem on top and sides and 1.5rem on the bottom to the safe-area insets.
- Card radius: `1.5rem` mapped to `rounded-card`.
- Key and input radius: `1rem` mapped to `rounded-key`.
- Pill radius: `rounded-full` for header actions and chips.
- Card padding: `p-3` for compact home controls, `p-4` for fieldsets and panels, `p-5` for the active content card.
- Keypad grid: 4 columns at 393px, 6 columns from `sm`, `gap-2.5`, `sm:gap-3`.
- Screen section gaps: `space-y-4` on home, `gap-2` inside the full-screen keypad, `space-y-5` on constructor and editor.
- Touch targets: every interactive control at least 56px high; primary home actions at least 64px; letter keys at least 68px.

## 4. Motion and States
- Press feedback uses `active:scale-[0.98]` with a 120ms transform transition. This maps to a real press action.
- Focus uses `focus-visible:ring-4 focus-visible:ring-sky` with a contrasting ring.
- Active set and mode chips use `bg-sun text-ink` and expose `aria-pressed="true"`.
- Pressed letter keys use `active:bg-mint`.
- `notice-flash` uses a 300ms opacity, transform and filter animation and is disabled by `prefers-reduced-motion`.
- No motion runs on decorative elements.

## 5. Primitives
- `PhoneShell`: cream full-screen app surface, safe-area padding, `Телефон` header, settings gear, support heart, power button and centered content column.
- `HomeControls`: one compact card with set chips, one `Режим` label and three short mode chips.
- `PrimaryActions`: three full width buttons for warmup, pronunciation and letters.
- `SettingsPanel`: back control and the `Наборы слов` entry for the constructor.
- `Keypad`: 33 immutable letter buttons in a 4 or 6 column grid, white keys with warm borders, full-screen mode with back-to-home control and short mode pill.
- `ContentPanel`: mode-specific response, oversized selected letter, real image and audio, stop-audio control and debug payload.
- `Constructor`: pack import/export and explicit word, rhyme and melody empty-or-filled labels.
- `LetterEditor`: three binding fieldsets with `Отменить`, `Сохранить` and `К списку` controls.

## 6. Responsive Behavior
- The app shell uses `min-height: 100dvh` with a `100vh` fallback. It never uses a fixed height or `overflow-hidden`.
- Content taller than the viewport scrolls vertically. No app content is clipped on iPhone 16 at 393x852.
- Horizontal width stays equal to the viewport. The content column is capped at 393px on larger screens.
- Safe-area padding is part of the shell, not optional. The viewport meta includes `viewport-fit=cover`.
- The 33-letter keypad is intentionally taller than one phone screen. Vertical scrolling is the intended behavior.
- The full-screen keypad removes the outer card border and side padding so the keys use the full width.

## 7. Accessibility Constraints
- Every interactive target is at least 56px high; primary home actions are at least 64px; letter targets are at least 68px.
- Every button has visible text or an unchanged `aria-label`.
- Header gear and support heart are inline SVG icons with `aria-label` and `aria-hidden` on the SVG.
- Form fields use native `label` wrappers and keep at least 56px height.
- Focus rings are visible on keyboard focus and use the `sky` accent.
- No emoji icons are used.

## 8. Accepted Debt
- Local placeholder illustrations and audio files are bundled in `public/images` and `public/audio`.
- The starter pack contains no authored words or poems.
- The prototype uses hash routing rather than a server-side router.
- The Godot reference has richer illustrations and character animation. This web pass adopts its palette, scale, spacing and layout logic, not its binary assets.
