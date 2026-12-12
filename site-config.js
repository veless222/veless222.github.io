/**
 * URL и бренд. Тексты карточек и UI — в i18n.js.
 * Поддомен agent.* — см. nordicore-orchestrator/deploy/reverse-proxy/Caddyfile.nordicore.example.
 */
window.NORDICORE_SITE = {
  brand: "NordiСore",
  /** Совпадайте с canonical / og:url / JSON-LD / robots / sitemap */
  canonicalUrl: "https://nordicore.ru/",
  /** "ru" | "en" | "both" — стартовый режим, если нет сохранения; "both" = как язык браузера */
  defaultLangMode: "both",
  /**
   * Опциональный endpoint для sendBeacon CTA (JSON). Пусто = только localStorage-журнал.
   * Если зададите внешний URL — добавьте его в connect-src CSP.
   */
  analyticsEndpoint: "",
  /** Рабочая консоль (SPA на app.*) */
  primaryCta: { href: "https://app.nordicore.ru/", ctaId: "primary_console" },
  /** Liveness оркестратора — обычно 200, если прокси смотрит на :3041 */
  secondaryCta: { href: "https://api.nordicore.ru/health", ctaId: "secondary_api_health" },
  /**
   * Ссылки под карточками (порядок строк = порядок cards в i18n).
   * Пустой массив — без блока ссылок у этой карточки.
   */
  cardLinkRows: [
    [
      {
        labelRu: "HTTP /health",
        labelEn: "HTTP /health",
        href: "https://agent.nordicore.ru/health",
      },
      {
        labelRu: "Документация API (/docs)",
        labelEn: "API docs (/docs)",
        href: "https://agent.nordicore.ru/docs",
      },
    ],
    [
      {
        labelRu: "Liveness /health",
        labelEn: "Liveness /health",
        href: "https://api.nordicore.ru/health",
      },
      {
        labelRu: "Readiness /health/ready",
        labelEn: "Readiness /health/ready",
        href: "https://api.nordicore.ru/health/ready",
      },
    ],
    [
      {
        labelRu: "Открыть консоль",
        labelEn: "Open console",
        href: "https://app.nordicore.ru/",
      },
    ],
    [
      {
        labelRu: "Монорепозиторий на GitHub",
        labelEn: "GitHub monorepo",
        href: "https://github.com/veless222/Nordicore-Agent",
      },
    ],
  ],
  links: {
    consoleApp: "https://app.nordicore.ru/",
    agentDocs: "https://agent.nordicore.ru/docs",
    orchestratorHealth: "https://api.nordicore.ru/health/ready",
    repo: "https://github.com/veless222/Nordicore-Agent",
    contact: "mailto:hello@nordicore.ru",
  },
};
