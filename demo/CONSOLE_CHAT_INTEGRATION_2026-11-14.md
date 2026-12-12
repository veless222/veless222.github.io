# Встраивание бренда NordeCore в реальный чат консоли (тестовый роллаут)

**Дата:** 2026-11-14. **Объект:** реальная консоль `/chat` (:5173, Vite/React 19, `nordicore-console`). **Режим:** тестово только чат, без изменения логики/API/тестовых id.

## Что сделано

| Файл | Изменение |
|---|---|
| `nordicore-console/src/components/BrandChatRibbon.tsx` | новый брендовый ribbon: знак A (N-core), `NORDECORE` (Unbounded Black), `INDUSTRIAL CHAT`, текущее время/смена, `tools: read-only`, мини-Northline |
| `nordicore-console/src/styles/nordecore-chat-brand.css` | новый scoped-стиль только для `.nc-shell--chat-focus`: тёмная палитра Polaris, teal-акцент, карточки/пузыри/композер, ribbon, адаптив ribbon |
| `nordicore-console/src/assets/fonts/unbounded-black.ttf` | брендовый шрифт (OFL) для wordmark |
| `nordicore-console/src/App.tsx` | импорт `nordecore-chat-brand.css` после global/ui-polish |
| `nordicore-console/src/components/ChatWorkspace.tsx` | рендер `<BrandChatRibbon/>` в solo и float-ветках |

**Не менялось:** логика чата, сессии, API, WebSocket, permissions, testid, IA. Тема scoped: `.nc-shell--chat-focus`, другие страницы не затронуты.

## Визуально

- тёмный «приборный» фон `#070C14`, панели `#0B1220`, карточки `#121B2B`, границы `#2A3648`;
- акцент teal `#2EC4B6` вместо прежнего голубого `--frost`;
- брендовый ribbon сверху: знак + `NORDECORE · INDUSTRIAL CHAT` + `DAY · HH:MM MSK` + смена + `tools: read-only` + Northline;
- сообщения/композер/карточки — в палитре Polaris, без изменения структуры.

## Проверка

| Проверка | Результат |
|---|---|
| `npm run build` (tsc + vite) | **rc=0**, сборка 2.25 s |
| Playwright `/chat` | ribbon присутствует (1), страница рендерится |
| console errors | только 2× API 500 из окружения (были до правок; не от бренда) |
| desktop 1440 | бренд-ribbon и чат отображаются |
| mobile 390 | ribbon адаптируется (скрывает tag/north), но сама консоль не mobile-responsive — **pre-existing**, не дефект бренда |

Скриншоты: `console-chat-brand.png` (актуальный), `console-chat-brand-mobile.png`.

## Ограничения теста

1. Ribbon статичен: «смена #D-114», `read-only`, shift-время — демо-значения, не из API. Следующий шаг — прокинуть реальные `shift/project/tools` из контекста чата.
2. Пока один лейбл «INDUSTRIAL CHAT»; для каждого проекта (Autonomy Plane, Plant, Vzor, KAL) нужен prop `projectLabel` и словарь лейблов.
3. Глубокие компоненты (evidence/approval/tool-call карточки) остаются в старом стиле — их нужно перевести на Polaris-компоненты.
6. Ribbon теперь принимает `projectLabel`; `ChatWorkspace` передаёт реальный project id из URL и title из `fetchChatProjects`. Локальный API `/chat/projects` сейчас даёт 500, поэтому label падает в `Industrial chat`; при здоровом API покажет имя проекта без правок.
4. Нет theme/motion переключателя в консоли — добавить после согласования (сейчас тёмная тема по умолчанию).
5. Mobile-консоль в целом не адаптирована — отдельная задача вне бренда.

## Следующий шаг

- `BrandChatRibbon({ projectLabel, shift, toolsPolicy })` + данные из `ChatWorkspace`/store.
- Токены Polaris в `design-system/tokens.css` (не только chat).
- Перенос `EvidenceCard`, `ApprovalCard`, tool-call в бренд-компоненты.
- Скриншот-тесты (Playwright) на ribbon/чат, axe.

## Итерация 2 (динамические данные)

- `BrandChatRibbon({ projectLabel, toolsPolicy })` — не хардкодит «#D-114»/«read-only»; показывает `DAY · HH:MM MSK` (реальное время), `brand test · UI only` и project label.
- `ChatWorkspace` вычисляет `routeProjectId` из `boot.projectId` / `?project=` и `projectTitles` из `fetchChatProjects`.
- При недоступном API project titles (сейчас 500 в локальном окружении) — fallback `Industrial chat`; ошибка не влияет на чат.
- `npm run build` — rc=0 (2.0 s), Playwright: ribbon 1, страница рендерится.

## Итерация 3 (сообщения, tool-call, evidence/approval)

- Перекрашены в Polaris **пузыри сообщений** (assistant `#121B2B`, user teal-soft), **tool-call карточки**, **ACI review / HITL approval**, **industrial result/evidence**.
- Проблема: тема консоли `summery` задаёт `--nc-chat-assistant-bg` на `.nc-chat-panel`; scoped-переменные не пробрасывались. Исправлено через `.nc-shell--chat-focus .nc-chat-panel { --nc-chat-* !important }`.
- Проверка computed: assistant bubble `rgb(18, 27, 43)`, text `rgb(244, 248, 252)` — контраст восстановлен.
- `npm run build` — rc=0; Playwright: чат открывается, история/боковая панель рендерятся, ribbon 1.
- Ограничение: project title по-прежнему fallback из-за 500 `/chat/projects`; реальные данные подставятся без правок.

## Итерация 4 (реальная policy в ribbon)

- `ChatWorkspace` читает `loadChatUiPrefs().permissionMode` и слушает `nc-chat-policy-change`.
- `AgentChatPanel` эмитит `nc-chat-policy-change` при изменении `permissionMode`.
- `BrandChatRibbon` маппит режим: `readonly → read-only`, `ask`, `allowlist`, `accept_edits → accept edits`; чип `policy: …`.
- Проверка: Playwright ribbon = `NORDECORE | INDUSTRIAL CHAT | DAY · 11:19 MSK | brand test · UI only | policy: accept edits`; `npm run build` rc=0 (2.2 s).
- Компонент переиспользуем: для Plant/Vzor/KAL достаточно передать `projectLabel` (лейбл проекта) и при необходимости `toolsPolicy`.
- Ограничение: project title fallback из-за 500 `/chat/projects`; policy обновляется при событии панели.

## Итерация 5 (лейбл NordeCore во всей консоли)

- `BrandWordmark` стал мастер-маркой: знак Heavy N + `NORDECORE` + project label; сохраняет `aria-label` (для тестов/скринридеров).
- `ConsoleHeader` больше не прячет бренд за условием `Nordicore Agent`: на всех не-чат страницах теперь `NORDECORE | <label>` (label = `uiConfig.brand.name`, т.е. лейбл проекта).
- `src/styles/nordecore-brand.css` — глобальные стили wordmark (teal CORE, mono label, Unbounded/fallback); чат-тема остаётся отдельной.
- `npm run build` — rc=0 (2.5 s).
- Скриншоты: `console-main-brand.png` (главная), `console-chat-brand.png` (чат).
- Ограничение: консоль остаётся в своей `summery`-теме (синий header), менялся только бренд-лейбл, не вся палитра — чтобы не ломать остальные экраны. Для полного dark-first нужно отдельное решение по теме консоли.
