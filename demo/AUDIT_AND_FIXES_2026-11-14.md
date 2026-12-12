# NordeCore demo: аудит, дефекты и исправления (v2)

**Дата:** 2026-11-14. **Роль:** архитектор/критик, визуализация, фронтенд. **Объект:** `final-demo-live.html` → новая `final-demo-v2.html` (+ внешние CSS/JS). **Метод:** ручной аудит, Playwright (Chromium), проверка WCAG 2.2 / CSP / Web Vitals-практик, сверка с современными веб-практиками.

## 1. Что было не так (и почему это важно)

| # | Severity | Дефект v1 | Риск | Исправление v2 |
|---|---|---|---|---|
| D1 | **High** | `innerHTML` для ленты событий + `onclick="navigator.clipboard..."` | XSS-вектор, ломка при строгом CSP, inline-код | DOM API `createElement`/`textContent`, `addEventListener`, без `innerHTML` |
| D2 | **High** | Инлайн `<script>`/`<style>`, слабая CSP | Невозможно ужесточить CSP; любой инжект исполняется | Внешние `final-demo-v2.{css,js}` + meta CSP: `default-src 'self'; script-src 'self'; object-src 'none'` |
| D3 | **High** | «motion: off» отключал только CSS, JS-таймеры продолжали менять DOM | Пользователь не может реально остановить движение (вестибулярная доступность) | Единый lifecycle: `startTimers/stopTimers`, `visibilitychange`, reduced-motion, toggle останавливает **всё** |
| D4 | **High** | Нет адаптива: фиксированные 2 колонки, controls поверх контента | Мобильный/планшетный сценарий не работает | Container queries + media fallback; проверено 390×844, overflow = 0 |
| D5 | **High** | Нет семантики/лендмарков, skip-link, `aria-pressed`, target size | Скринридер/клавиатура/тач — барьеры (WCAG 2.2) | `header/main/section`, h1–h3, skip-link, `aria-pressed`, кнопки ≥24 px (44 px на mobile), `:focus-visible` |
| D6 | **High** | `prefers-reduced-motion` не учитывался в JS; анимации безусловны | Нарушение пользовательской настройки | Default motion = off при `reduce`; media-query + toggle; `prefers-reduced-data` скрывает particles/scan |
| D7 | Medium | Тема не сохранялась; light-тема «протекала» в тёмную панель | Сброс темы при перезагрузке, неверные токены | `localStorage` (try/catch), `data-theme` scope, View Transitions API для смены, dark-first по умолчанию |
| D8 | Medium | `color-mix()` без fallback; цветовые токены смешивались | Старые браузеры/forced-colors → нечитаемо | Fallback-переменные `--*-soft` (rgba); проверено, `color-mix` в v2 отсутствует |
| D9 | Medium | Мелкий текст 8–9 px, muted-цвета близко к порогу | Плохая читаемость на цеховом экране/мобильном | Минимум 9–11 px для mono-лейблов, 11 px mobile meta, контраст усилен |
| D10 | Medium | Шрифт 481 КБ без preload/swap | FOIT/медленный первый рендер | `<link rel=preload as=font crossorigin>`, `font-display:swap`; в проде — subset WOFF2 |
| D11 | Medium | Нет favicon → 404 в консоли | Шум, неполный бренд | SVG favicon `logos/brutal-heavy.svg`; console errors = 0 |
| D12 | Medium | Нет `forced-colors`, `prefers-contrast`, print | Доступность/печать | Добавлены media-блоки (`CanvasText`, `Highlight`, усиленные границы, print) |
| D13 | Low | Декоративные SVG без `aria-hidden`; gauge без текстовой альтернативы | Лишние объявления/непонятный смысл | `aria-hidden` для декора, `role=img` + `aria-label` для north/gauge/spark |
| D14 | Low | Копирование без обратной связи; нет клавиатурных шорткатов | UX/доступность | `toast` + `aria-live`, fallback `execCommand`, T/M шорткаты |
| D15 | Low | Анимации без `contain`/паузы на скрытой вкладке; 18 частиц | Лишняя нагрузка/батарея, INP | `contain`, 12 частиц, пауза `visibilitychange`, `content-visibility:auto` |
| D16 | Low | Нет print-стилей и meta description/theme-color | Мелочи бренда/печати | Добавлены |

## 2. Что применено из современных практик

| Практика | Где | Зачем |
|---|---|---|
| **CSP + внешние ассеты** | meta CSP, `final-demo-v2.js` | Защита от инъекций, строгий `script-src 'self'`; [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP) |
| **DOM textContent вместо innerHTML** | лента событий, toast | Устранение XSS; [Chrome security guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/security/security) |
| **View Transitions API** | переключение темы (`startViewTransition`) | Плавная смена без «вспышки», progressive enhancement; [Chrome View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions) |
| **Container queries** | `.content`, `.products` | Компонентная адаптивность, не только viewport; [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries) |
| **`@starting-style`** | toast | Анимация появления в top-layer без JS-хаков |
| **`:has()`** | `.panel:has(.pill--bad)` | Статус панели влияет на акцент шапки без JS |
| **`color-scheme` / темы** | `:root`, `[data-theme]` | Нативные контролы, корректные scrollbar/autofill; [MDN color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme) |
| **`text-wrap: balance`** | h1–h3 | Аккуратные переносы заголовков |
| **`content-visibility: auto`** | products/footer | Меньше работы на первом рендере |
| **`prefers-reduced-motion` / `-contrast` / `-data` / `forced-colors`** | CSS+JS | Доступность и экономия; [MDN reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) |
| **WCAG 2.2: target size, focus visible** | кнопки 24–44 px, `:focus-visible` | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| **INP-практики** | лёгкие обработчики, пауза на hidden, без layout thrash | Меньше блокировок; [web.dev INP](https://web.dev/articles/optimize-inp) |
| **Font preload/swap** | `preload`, `font-display:swap` | Быстрый текст, без FOIT |

## 3. Проверка (Playwright, Chromium)

| Проверка | Результат |
|---|---|
| console/page errors | **0** |
| начальная тема | `dark` (brand-first) |
| переключение темы | `dark → light`, `localStorage=light`, `aria-pressed=false` |
| motion off | `body.no-motion`, таймеры остановлены, `localStorage=off` |
| `prefers-reduced-motion: reduce` | motion off по умолчанию, кнопка `aria-pressed=false` |
| mobile 390×844 | горизонтальный overflow = **0** |
| копирование digest | toast «digest скопирован» |
| northline aria-label | обновляется: «…сейчас 09:49, прошло 48 процентов» |
| CSP | внешний JS, inline-скриптов/`onclick`/`innerHTML` нет |

Скриншоты: `final-demo-v2.png` (dark), `final-demo-v2-light.png`, `final-demo-v2-mobile.png`.

## 4. Остаточные риски (честно)

1. **Это демо, не продукт:** фейковые данные, нет бэкенда/auth/tenant-изоляции.
2. **Inline style attrs (33)** остались для позиций/ширин; CSP `style-src 'unsafe-inline'`. В React-компонентах заменить на CSS-классы/переменные, затем убрать `unsafe-inline`.
3. **Шрифт:** Unbounded TTF 481 КБ; нужен subset (latin+cyrillic) в WOFF2, иначе первый рендер тяжёлый.
4. **Сервер:** `python -m http.server` даёт directory listing и не ставит security/cache headers; для продакшена — nginx/reverse-proxy, `Cache-Control`, HSTS, X-Content-Type-Options.
5. **Автотесты:** axe/Lighthouse/CI и кросс-браузер (Firefox/Safari) не прогонялись; добавить `@axe-core/playwright` + бюджет Lighthouse (LCP/INP/CLS).
6. **Контраст:** выборочно проверен визуально; нужен автоматический расчёт всех пар (WCAG AA), особенно amber/teal на light.
7. **Motion:** даже при 12 частицах на слабых GPU возможна нагрузка; лимит и `prefers-reduced-data` есть, но нужен замер.
8. **Данные:** лента/счётчики симулируются; в проде — WebSocket/SSE с backpressure и батчингом.

## 5. Следующий шаг

Перенести v2 в **React + Polaris**:
`<AppShell>`, `<BrandHeader>`, `<ThemeProvider>`, `<MotionProvider>`, `<ShiftHeader>`, `<Northline>`, `<EventFeed>`, `<ActionList>`, `<EvidenceCard>`, `<HandoverCard>`, `<ApprovalCard>`, `<RiskGauge>`, `<ProductGrid>`; токены — CSS variables; тесты — Playwright + axe; Storybook.
