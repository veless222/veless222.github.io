# NordeCore UI Canon (канон интерфейсов всех продуктов)

**Статус:** обязательный канон для новых экранов и продуктов NordeCore: Console, Chat, Plant, Vzor, KAL, Autonomy Plane.
**Основа:** Polaris (токены), Heavy N + Unbounded Black, Northline, «тихая поверхность — громкий сигнал».
**Правило:** продукт меняет **центр** (workspace), но **не оболочку**: шапка, навигация, контекст, статус-бар и правила одинаковы.

## 1. Анатомия оболочки (App Shell)

```
┌──────────────────────────────────────────────────────────────────────┐
│ TOP BAR 56px: [N-core] NORDECORE · PRODUCT   env/tenant  status  user │
├───────────────┬──────────────────────────────────────┬───────────────┤
│ LEFT RAIL     │ PAGE HEADER: breadcrumb/title/actions │ CONTEXT 320px │
│ 240/64px      │ RISK STRIP (только при риске)        │ shift/evidence│
│ nav sections  ├──────────────────────────────────────┤ approvals     │
│ projects      │ MAIN WORKSPACE (12-col, 8pt)         │ tools/policy  │
│ assets        │ cards / table / timeline / chat      │               │
├───────────────┴──────────────────────────────────────┴───────────────┤
│ STATUS BAR 28px: OT read-only · egress 0 · sync 3s · build · version  │
└──────────────────────────────────────────────────────────────────────┘
```

1. **Top bar** — бренд-марка, лейбл продукта, окружение/tenant, live-статус, пользователь; высота 56, sticky.
2. **Left rail** — разделы + активный проект/объект; 240 px, collapsed 64 px; клавиатурная навигация.
3. **Page header** — хлебные крошки, заголовок, подзаголовок, 1 primary action + secondary; risk strip появляется только при риске.
4. **Main** — сетка 12 колонок, 8 pt, max 1440; компоненты только из канона.
5. **Context panel** — смена/evidence/approvals/policy; 320 px; скрывается < 1100 в drawer.
6. **Status bar** — всегда: OT read-only, egress, sync, build/version; не декор, а контракт.

## 2. Продуктовые режимы (один shell)

| Продукт | Лейбл | Центр (workspace) | Контекст |
|---|---|---|---|
| Console | `NORDECORE · INDUSTRIAL` | обзор смены, инциденты, действия | shift/evidence/approvals |
| Chat | `NORDECORE · CHAT` | диалог с Ангелиной + tool-call/approval | policy/evidence/shift |
| Plant | `NORDECORE · PLANT` | цифровой двойник, оборудование | asset/telemetry |
| Vzor | `NORDECORE · VZOR` | evidence, отчёты, спектры | источник/версия |
| KAL | `NORDECORE · KAL` | знания/документы/цитаты | ревизия/владелец |
| Autonomy Plane | `NORDECORE · AUTONOMY` | SDL-задачи, агенты, runs | policy/approvals |

## 3. Токены (Polaris)

- Цвет: `#070C14` фон, `#0B1220` панель, `#121B2B` карточка, `#2A3648` граница, `#E8EEF6` текст, `#9AA7B8` muted.
- Сигналы: teal `#2EC4B6` (норма/verified), amber `#F5A623` (решение/риск), red `#E5484D` (критично), green `#3DD68C` (approval), blue `#6EA8FE` (инфо). **≤2 сигнальных на экран.**
- Тип: Unbounded Black — бренд/заголовки; IBM Plex Sans — UI; IBM Plex Mono — ID/digest/телеметрия. Цифры tabular.
- Радиусы 2/4/8; сетка 8 pt; тени только у меню/модалок; dark-first, light — day shift.

## 4. Компоненты канона

`StatusPill` (8 статусов), `RiskBadge` (read/write/act/destructive), `PageHeader`, `KpiTile`, `DataTable` (sticky first col, numeric right), `EvidenceCard` (источник+digest+verified), `ApprovalCard` (риск, scope, nonce, expiry, Allow once/Reject), `Timeline`, `ToolCall`, `Composer`, `EmptyState`, `ErrorState`, `Skeleton`, `Toast`, `Dialog/Drawer`, `Tabs`, `FilterBar`, `Pagination`.

**Обязательные состояния:** loading (skeleton, не спиннер на весь экран), empty (объяснение + действие), error (что делать + retry), partial (что не загрузилось), permission denied, offline.

## 5. Правила (must)

1. Никакой записи без approval; approval всегда виден в контексте.
2. Каждый факт — с источником; evidence — с digest; «verified/unverified» явно.
3. Нельзя кодировать статус только цветом: иконка + текст + цвет.
4. Не более одного primary action на экран; destructive — red + подтверждение.
5. Никаких «магических» AI-эффектов, градиентов, роботов; motion только по смыслу, `prefers-reduced-motion`.
6. Focus-visible, skip-link, landmark'и, target ≥24 px (44 px mobile), контраст AA.
7. Таблицы не сжимать: horizontal scroll + sticky first column; колонки приоритезировать.
8. Тексты: RU-first, коротко, фактно; числа с единицами и timezone MSK.
9. Egress=0 в закрытом контуре; внешние ссылки — только с индикатором.
10. Все экраны используют **один** shell и токены; локальные отклонения — только через ADR.

## 6. Адаптив

| Ширина | Поведение |
|---|---|
| ≥1200 | 3 зоны: rail + main + context |
| 1100–1199 | context → drawer, rail 64 |
| 800–1099 | rail → top nav, main full |
| <800 | one column; composer sticky; таблицы scroll; top bar 48 |

## 7. Чек-лист приёмки нового экрана

- [ ] Shell/top bar/left rail/status bar на месте; product label верный.
- [ ] Заголовок, breadcrumb, один primary action.
- [ ] Нет записи без approval; approval-карточка с nonce/expiry.
- [ ] Факты с источниками/digest; verified/unverified.
- [ ] Loading/empty/error/partial обработаны.
- [ ] ≤2 сигнальных цвета; статус не только цветом.
- [ ] Keyboard/focus/skip-link; target size; contrast AA.
- [ ] 1440/1024/390 проверены; таблицы scroll.
- [ ] Нет AI-клише; motion выключаем.
- [ ] Токены Polaris; никаких локальных hex вне токенов.

## 8. Реализация

- Шаблон: `src/design-system/CanonShell.tsx` + `src/styles/nordecore-canon.css`.
- Бренд-марка: `BrandWordmark` (Heavy N + NORDECORE + product label).
- Чат-оболочка: `BrandChatRibbon` + `ChatWorkspace` (тестовый роллаут).
- Визуальный эталон: `nordecore-review/brand/ui-canon.html` (+ PNG).
- Любое отклонение от канона — ADR в `docs/` и ссылка здесь.
