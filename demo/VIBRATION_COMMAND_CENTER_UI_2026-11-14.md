# Вибродиагностика: Command Center — дизайн и улучшения

**Дата:** 2026-11-14. **Только веб-интерфейс**, без бэкенда/управления. Маршрут: `/industrial/vibration/command`.

## 1. Идея

Сделать вибродиагностику **броской, живой и красочной**, но не «дашбордом ради дашборда»: это **приборная панель оператора**, где цвет = риск, движение = live, а каждая цифра имеет источник.

Принципы:
- **контекст виден** (asset, диапазон, live/pause, демо);
- **цвет — сигнал**, не декор: teal/cyan норма, amber предупреждение, red авария, violet risk;
- **живость — по смыслу**: live-feed, scan, pulse, но отключается `prefers-reduced-motion`;
- **прогрессивное раскрытие**: KPI → спектр → тренд/waterfall → диагноз/правила → флот.

## 2. Что на экране

| Блок | Фичи |
|---|---|
| Hero | логотип АЭМ/Росатом, live/pause, Day/Night, «Сравнить» |
| KPI strip | флот 6/6, аварии, предупреждения, risk index с кольцом, TTC с баром |
| Спектр | SVG-график, гармоники 1X/2X/3X, выбранный пик, baseline-overlay, диапазон 1h/8h/24h |
| Тренд | RMS-линия, заливка, точки, uncertainty/forecast-off, «не RUL» |
| Waterfall | 16×46 heatmap, цветовая шкала риск-уровней |
| Диагноз | BPFO, confidence, evidence-chips, «не RUL», черновик осмотра |
| Правила | ISO-10816, BPFO-1, sensor missing; цветовые полосы |
| Флот | 6 карточек с mini-sparkline, статус-точкой, RMS; клик переключает весь экран |
| Live feed | события с цветными точками и временем, счётчик |
| Датчики | health-бары A/B/синхро, «нет данных» |

**Интерактив:** выбор актива, pin пика, сравнение baseline, pause/live, day/night, диапазон; всё мгновенно, без перезагрузки.

## 3. Почему выглядит «живо»

- **неоновые акценты**: cyan glow на спектре, градиент KPI, свечение ring;
- **цветовые коды**: 5 сигнальных цветов, но ≤2 на смысловой блок;
- **микроанимации**: scan по спектру, pulse live, pin-pulse, hover-lift карточек, появление ассетов;
- **данные как текстура**: field-паттерн, gridlines, heatmap;
- **контраст**: тёмный «прибор» + светлый day-режим;
- **адаптив**: 5 KPI → 3 → 2, side → grid, mobile single column;
- **a11y**: `prefers-reduced-motion`, контраст, семантика, alt/aria.

## 4. Что изучено (2026)

- **Modern CSS 2026:** container queries, subgrid, `oklch()`, `color-mix()`, View Transitions, `:has()`, `@property` — применяем токены/`color-mix`/glow, планируем `oklch` и view-transition для смены актива.
- **Industrial HMI:** тренд к «оператор будущего» — контекст, обзор флота, live-сигналы, меньше декоративной аналитики; цветовые пороги и явные состояния.
- **Data-viz:** категориальные палитры и доступность; не полагаться только на цвет — дублируем подписями/иконками.
- **Micro-interactions:** hover-lift, tab/pulse, быстрые переходы 120–200 ms, отключаемые.

Источники: [Modern CSS 2026](https://raw.githubusercontent.com/mcorbett51090/RavenClaude/refs/heads/main/plugins/web-design/knowledge/modern-css-2026.md), [Tumasyan: copilots](https://www.tumasyan.com/writing/designing-a-copilot-engineers-will-use/), [Data viz colours](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-colours-in-charts/), [UI micro-interactions](https://rune.codes/hub/tech-trends/ui-micro-interactions-the-details-that-make-apps-feel-premium), [HMI operator future](https://stage.arcweb.com/blog/operator-future-evaluating-next-generation-hmi-software-suppliers).

## 5. Реализация

- `src/pages/VibrationCommandCenterPage.tsx` — страница, mock-данные, SVG-графики, интерактив.
- `src/styles/vibration-command.css` — тема, KPI, спектр, waterfall, флот, live, адаптив.
- Маршруты: `/industrial/vibration/command`, `/plant/vibration/command`.
- `npm run build` — rc=0; Playwright: 0 ошибок, overflow=0.

## 6. Дальнейшие UI-фичи

1. **View Transitions** при смене актива (плавный морфинг карточек/графика).
2. **Container queries/subgrid** для KPI/флот-карточек в узких панелях.
3. **OKLCH-токены** для перцептивно ровной палитры и тем.
4. **Сравнение двух измерений** side-by-side + diff-режим.
5. **Аннотации на спектре** (заметки инженера, сохранение в localStorage).
6. **Экспорт PNG/PDF** и «презентационный режим».
7. **Клавиатура и screen-reader** для chart-навигации.
8. **Мини-карта флота** и алерты с подтверждением (frontend-only).
