# NordeCore Chat × Вибродиагностика: дизайн и улучшения

**Дата:** 2026-11-14. **Статус:** реализован P0 в реальной консоли: `/industrial/chat/vibration`.

## 1. Идея

Взять **Workbench диагноста** (спектр, тренд, evidence, диагноз, основания, правила) и встроить его в чат как **вторую поверхность**, а не как ещё один дашборд. Разговор и диагностика должны быть **синхронизированы**: сообщение → evidence → пик спектра → тренд → «почему».

Исследование UX industrial copilots подтверждает: специалисту нужны **видимый контекст**, **проверяемый результат** и **дешёвый отказ**, а не «личность» ассистента ([Tumasyan, 2026](https://www.tumasyan.com/writing/designing-a-copilot-engineers-will-use/)).

## 2. Что взято из вибродиагностики

| Фича Workbench | Как применено в чате |
|---|---|
| Спектр с кликом по бину, гармониками 1X/2X/3X | интерактивный спектр в canvas; клик меняет фокус и pin |
| Тренд + uncertainty/forecast-off | панель «Тренд», sparkline, «не RUL» |
| Indicators (RMS/1X/2X/THD/BPFO) | кликабельные показания, cross-highlight |
| Rule hits (ISO 10816/BPFO) | evidence chips `freq:118`, переход к пику |
| Grounded diagnosis (confidence, rationale, refs) | вкладка «Диагноз» + confidence ring; grounding-gate |
| Osnovaniya packet (hypotheses/limitations/missing/pins) | вкладка «Основания»: почему, что не хватает, safe next step |
| Evidence panel (spoken/next/action draft/no auto-send) | вкладка «Evidence»: следующий шаг, owner, запрет auto-apply |
| Time-to-cause | компактная метрика в «Тренде» |
| Provenance/demo/honesty | бейдж live/confidence, «не RUL», demo |
| Tabs/nav/role/gate | canvas tabs + read-only context chips |

## 3. Новая анатомия чата

```
HEADER: asset · measurement · live · risk · confidence
┌─────────────────────────────┬─────────────────────────────────┐
│ THREAD                      │ DIAGNOSTIC CANVAS                │
│ user / assistant             │ tabs: Спектр/Тренд/Evidence/…   │
│ tool/evidence chips          │ spectrum (interactive)           │
│ composer + context chips     │ indicators / rules / diagnosis   │
│ approval draft               │ confidence + provenance           │
└─────────────────────────────┴─────────────────────────────────┘
ACTIONS: «Открыть диагноз» · «Почему?» · «Черновик наряда» (approval)
```

**Правила:**
- контекст (asset, измерение, режим, источник) виден всегда;
- результат не применяется сам — только черновик/approval;
- отказ — один клик, без потери места в чате;
- сообщения ссылаются на evidence, а не «верьте мне»;
- domain/safety ответы не прячут uncertainty.

## 4. Улучшения «выразительность и живость»

1. **Живой спектр:** мягкое свечение активного пика, курсор-бин, анимация появления при смене измерения (120–200 ms), без «пляски» всего экрана.
2. **Синхронизация:** клик по сообщению/чипу подсвечивает пик; клик по пику добавляет pin в чат; единый `selectedHz`.
3. **Confidence ring** и `live` pulse — только по смыслу; `prefers-reduced-motion` отключает.
4. **«Почему?»** раскрывает основания: гипотезы, ограничения, missing inputs, safe next step.
5. **Evidence-first пузыри:** каждый ответ содержит chips источников и «не RUL» дисклеймер.
6. **Progressive disclosure:** canvas tabs вместо стены графиков; на мобильном — stacked, canvas collapsible.
7. **Micro-interactions:** hover на индикаторах, выбранный бин, tab underline glow, typing indicator, но **без** AI-клише.
8. **Action rail:** «Черновик наряда» → approval-карточка; auto-start off.
9. **Live/scan mode:** новые измерения приходят с pulse; старые данные помечаются stale.

## 5. UX-риски и контрмеры

| Риск | Контрмера |
|---|---|
| Два конкурирующих поверхности | canvas сворачивается; чат остаётся главным |
| Chart junk | только нужные оси/гармоники; без 3D/градиентного шума |
| Ложная уверенность | grounding-gate, confidence, «не RUL», limitations |
| Мобильная перегрузка | stacked layout, tabs, canvas drawer |
| Медленный live-спектр | SVG, throttling, reduced motion, no canvas lib |
| Несоответствие данных | demo/live badge, provenance, pins |

## 6. Реализация P0 (сделано)

- `src/pages/VibrationChatPage.tsx` — маршрут `/industrial/chat/vibration` (и `/plant/chat/vibration`).
- Использованы реальные компоненты: `SpectrumChart`, `VibrationTrendPanel`, `VibrationEvidencePanel`, `VibrationDiagnosisBody`, `VibrationOsnovaniyaPanel`, `VibrationIndicatorsPanel`, `VibrationRuleHitsList`, `VibrationTimeToCauseBody`.
- `src/styles/vibration-chat.css` — выразительная тема, grid, tabs, pulse, confidence ring, responsive.
- Демо-данные: пик 118 Гц/BPFO, RMS 3.2, тренд 14 замеров, ISO/BPFO rules, diagnosis confidence 0.82.
- Проверка: `npm run build` rc=0; Playwright route без ошибок; overflow=0.

## 7. Дальше (P1–P3)

| Фаза | Что |
|---|---|
| P1 | Реальные данные: report/measurement/spectra/trend/evidence APIs; клик по сообщению → pin; demo/live provenance |
| P2 | Связка с ACP/DSH: tool calls в чате, approval, evidence manifest; grounding gate на сервере |
| P3 | Live WebSocket/SSE: новые измерения, scan mode, alerts, mobile drawer, a11y-аудит |

## 8. Метрики

- time-to-cause (тревога → подтверждённая причина);
- доля ответов с evidence/digest;
- approval rate и % отклонённых без потери места;
- клики «Почему?»/«Открыть диагноз»;
- mobile completion; ошибки chart/latency.

## 9. Источники

- [Designing a copilot engineers will actually use — Tumasyan](https://www.tumasyan.com/writing/designing-a-copilot-engineers-will-use/)
- [AI chatbot UX patterns 2026 — AYDesign](https://www.aydesign.ai/blog/ai-chatbot-ux-design-patterns-2026)
- [VibeSensor spectrum UI interaction issue](https://github.com/Skamba/VibeSensor/issues/1754)
- [UI micro-interactions 2026](https://rune.codes/hub/tech-trends/ui-micro-interactions-the-details-that-make-apps-feel-premium)


## P0.1 — frontend-only polish (14.11)

Добавлено без бэкенда:
- **Focus mode** — canvas на всю ширину, чат скрывается.
- **Measurement strip** — три измерения (14:32 / 13:05 / 11:40), клик меняет спектр/пик/RMS/confidence.
- **Diagnostic insight card** в чате: BPFO, RMS, пик, confidence, кнопки «Открыть диагноз»/«Показать пик».
- **Live sync counter** и scan-линия по спектру (отключается reduced-motion).
- **Sync selectedHz**: клик по спектру → pin; клик по измерению → пик; chips в чате → вкладка.
- Всё на mock-данных, только фронтенд; API/ACP/approval не трогались.
- `npm run build` rc=0; Playwright: 0 ошибок, overflow=0.


## 10. Визуальная система вибродиагностики → чат (только UI)

Взято из оболочки/пульта вибродиагностики, **без управляющих функций**:

| Элемент вибро UI | Применение в чате |
|---|---|
| Логотип АЭМ-технологии / Росатом | белый logo-chip в шапке чата + брендовая полоса |
| Росатом-синий `#0033a0` / `#0057b8` | шапка чата, primary buttons, активные ссылки |
| Cyan `#00a3e0`, sky `#4fc3f7` | live-точка, confidence-ring, selected pin, scan |
| Ice `#f4f8fc`, white cards | thread/canvas, карточки, composer |
| Bronze/gold tabs `#8a6a3f` / `#e8dcc7` | активная вкладка диагностики (как в пульте) |
| IBM Plex Sans/Mono | заголовки, eyebrow, метрики, chips |
| Field-паттерн (белые линии по синему) | фон страницы/шапки |
| Скругления 8–12, тонкие границы, мягкие тени | карточки, кнопки, pills |
| Warning/amber | риск-чип, rule hit, insight badge |

**Микродетали:** live sync counter, pulse, cyan scan по спектру, hover-lift кнопок, tab-underline, focus-within composer, measurement pills, confidence ring, pin-подпись, «вероятно» badge, hover на индикаторах, reduced-motion.

**Улучшения выразительности:** контраст синей шапки и светлого рабочего поля; бронзовые tabs как визуальный «пульт»; спектр — тёмный «экран прибора» внутри белой карточки; один cyan-акцент на действие; нет AI-градиентов/клише.

**Проверка:** build rc=0; Playwright: 0 ошибок, overflow=0.
