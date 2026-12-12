# Счётчики коммитов: чат / файлы / общий

**Дата:** 2026-11-14. **Где:** реальная консоль `/chat` (Vite :5173, `nordicore-console`).
**Контекст:** commit/push из UI были удалены политикой P6-01 (security), поэтому счётчики «пропали». Вернули **только счётчики**, без возврата commit/push.

## Что было найдено

- `WorktreeStatBadge` в футере показывал `+added / −removed` и `к коммиту N` — это **файлы**, не коммиты.
- `ChatChangesBar` над composer показывал Changes/Commit/Push только при dirty и **не показывал число коммитов**.
- Отдельного API для коммитов не было; `/__nordicore/worktree-stat` считает только рабочее дерево.
- После правок бренда feature не удалялась — она просто была скрыта/без коммит-счётчика; commit/push остаются отключены.

## Что сделано

### 1) API: `/__nordicore/commit-stat` (read-only)

- `GET /__nordicore/commit-stat` → `{commits, branch, head, last:{sha,subject,date}}` — **общий** счётчик.
- `GET /__nordicore/commit-stat?paths=a,b` → `commits` — коммиты, затрагивающие **файлы чата**; `scoped:true`.
- `?paths=` (пусто) → `commits:0` (чат без записей), не общий счётчик.
- Loopback-only (Host/Origin), `Cache-Control: no-store`, timeout 8s, paths sanitized; commit/push endpoint остаются 404.

### 2) UI: три счётчика

| Где | Что показывает |
|---|---|
| **Чат** (`ChatChangesBar` над composer) | `commits N` (по путям чата) · `files M` (файлов к коммиту); видно даже в чистом чате |
| **Файлы** (футер `WorktreeStatBadge`) | `files N` — файлов к коммиту; `+added / −removed` |
| **Общий** (футер) | `commits 2085` — всего коммитов в HEAD; `branch`; `head` в title |

- В чистом чате кнопки `Changes/Commit/Diff/Push` скрыты (`.nc-chat-changes--clean`), остаются только счётчики.
- При dirty возвращаются кнопки; commit/push по-прежнему отключены политикой и дают note «Используйте CLI git».

## Проверка

```bash
curl -s http://127.0.0.1:5173/__nordicore/commit-stat
# {"ok":true,"branch":"fix/s2-failures-2026-11-14","head":"1b0f1012","commits":2085,...}

curl -s 'http://127.0.0.1:5173/__nordicore/commit-stat?paths='
# {"ok":true,"commits":0,"scoped":true,...}
```

| UI | Значение |
|---|---|
| ChatChangesBar | `commits 0 | files 0` (пустой чат) |
| WorktreeStatBadge | `+139 / −17 | files 5 | commits 2085 | fix/s2-failures-2026-11-14` |
| `npm run build` | **rc=0** |

Скриншот: `console-counters-chat.png`.

## Важно про запуск

- Vite поднимался с `NORDICORE_DEV_GIT_UI=1` — иначе middleware `/__nordicore/*` не регистрируется и возвращается SPA HTML.
- Сервер перезапущен; HMR работает, страница `/chat` живая.

## Ограничения / следующий шаг

1. «Коммиты чата» сейчас = коммиты, **затрагивающие пути чата**, а не «сделаны за сессию». Для точного «за сессию» нужно сохранить `start_sha` при старте чата и считать `git rev-list start_sha..HEAD -- paths`.
2. Пока в пустом чате 0/0; при появлении файлов chat scope подхватится.
3. Commit/push UI не возвращаем без отдельного security-решения.
