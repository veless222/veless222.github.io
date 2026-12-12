/**
 * Тексты витрины RU / EN. Логика переключения — в site-app.js.
 */
window.NORDICORE_I18N = {
  ru: {
    badge: "Платформа",
    tagline:
      "Агент, оркестратор тикетов и операторская консоль — единая среда для команд и автоматизации.",
    featuresTitle: "Возможности",
    linksTitle: "Быстрые ссылки",
    linksNavLabel: "Быстрые ссылки",
    primaryCta: "Открыть консоль",
    primaryCtaAria: "Открыть операторскую консоль NordiСore",
    secondaryCta: "Статус API",
    secondaryCtaAria: "Проверить liveness API оркестратора (GET /health)",
    linkConsole: "Консоль",
    linkAgentDocs: "Документация агента (/docs)",
    linkOrchestratorReady: "Готовность оркестратора",
    linkRepo: "Репозиторий",
    footerContact: "Контакт",
    footerContactMail: "Почта",
    langLabel: "Язык",
    langRu: "RU",
    langEn: "EN",
    langBoth: "Оба",
    themeLabel: "Тема",
    themeDark: "Тёмная",
    themeLight: "Морозное утро",
    themeAria: "Тема оформления",
    metaDescription:
      "NordiСore — AI-агент, очередь задач, консоль оператора и контроль затрат для команд.",
    domainHintTitle: "Варианты для домена",
    domainHintBody:
      "Сейчас: nordicore.ru — витрина, api.nordicore.ru — оркестратор, app.nordicore.ru — консоль (когда выложена). Agent API — отдельный поддомен при необходимости. Подробности — README в каталоге public-site.",
    cards: [
      {
        title: "NordiСore Agent",
        body: "Диалог, инструменты, MCP, гибрид с локальными моделями. HTTP API и веб-чат.",
      },
      {
        title: "Оркестратор",
        body: "Тикеты, бюджет, аудит и трассы — контроль затрат и очередь для B2B-сценариев.",
      },
      {
        title: "Консоль",
        body: "Единая панель: тикеты, метрики, обучение, поток событий агента.",
      },
      {
        title: "Интеграции",
        body: "Портал контента, ComfyUI, соседние репозитории — через MCP и API по мере подключения.",
      },
    ],
  },
  en: {
    badge: "Platform",
    tagline:
      "Agent, ticket orchestrator, and operator console — one stack for teams and automation.",
    featuresTitle: "Capabilities",
    linksTitle: "Quick links",
    linksNavLabel: "Quick links",
    primaryCta: "Open console",
    primaryCtaAria: "Open the NordiСore operator console",
    secondaryCta: "API status",
    secondaryCtaAria: "Check orchestrator liveness (GET /health)",
    linkConsole: "Console",
    linkAgentDocs: "Agent API docs (/docs)",
    linkOrchestratorReady: "Orchestrator readiness",
    linkRepo: "Repository",
    footerContact: "Contact",
    footerContactMail: "Email",
    langLabel: "Language",
    langRu: "RU",
    langEn: "EN",
    langBoth: "Both",
    themeLabel: "Theme",
    themeDark: "Dark",
    themeLight: "Frosty morning",
    themeAria: "Color theme",
    metaDescription:
      "NordiСore — AI agent, task queue, operator console, and cost control for teams.",
    domainHintTitle: "Domain layout options",
    domainHintBody:
      "Current layout: nordicore.ru — landing, api.nordicore.ru — orchestrator, app.nordicore.ru — console (when deployed). Add an agent subdomain if needed. See README in public-site.",
    cards: [
      {
        title: "NordiСore Agent",
        body: "Chat, tools, MCP, hybrid with on-prem models. HTTP API and web UI.",
      },
      {
        title: "Orchestrator",
        body: "Tickets, budget, audit, and traces — spend control and queues for B2B workflows.",
      },
      {
        title: "Console",
        body: "One pane: tickets, metrics, learning, live agent event stream.",
      },
      {
        title: "Integrations",
        body: "Content portal, ComfyUI, sibling repos — wired via MCP and APIs as you enable them.",
      },
    ],
  },
};
