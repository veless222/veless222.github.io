/**
 * URL и бренд. Тексты карточек и UI — в i18n.js.
 * Поддомен agent.* — см. nordicore-orchestrator/deploy/reverse-proxy/Caddyfile.nordicore.example.
 */
window.NORDICORE_SITE = {
  brand: "NORDICORE",
  /** Совпадайте с canonical / og:url / JSON-LD / robots / sitemap */
  canonicalUrl: "https://nordicore.ru/",
  /** "ru" | "en" | "both" — стартовый режим, если нет сохранения; "both" = как язык браузера */
  defaultLangMode: "both",
  /**
   * Опциональный endpoint для sendBeacon CTA (JSON). Пусто = только localStorage-журнал.
   * Если зададите внешний URL — добавьте его в connect-src CSP.
   */
  analyticsEndpoint: "",
  /** Консоль: демо-снимок интерфейса (реальная консоль — только во внутреннем контуре) */
  primaryCta: { href: "https://nordicore.ru/console/", ctaId: "primary_console" },
  /** Хаб всех веб-интерфейсов */
  secondaryCta: { href: "https://nordicore.ru/interfaces/", ctaId: "secondary_interfaces" },
  /**
   * Ссылки под карточками (порядок строк = порядок cards в i18n).
   * Пустой массив — без блока ссылок у этой карточки.
   */
  cardLinkRows: [
    [
      { labelRu: "Интерфейсы", labelEn: "Interfaces", href: "/interfaces/" },
      { labelRu: "Ops Console (демо)", labelEn: "Ops Console (demo)", href: "/console/" },
    ],
    [
      { labelRu: "Витрина завода", labelEn: "Plant HMI", href: "/plant/" },
      { labelRu: "Брендовые демо-страницы", labelEn: "Brand demo pages", href: "/demo/" },
    ],
    [
      { labelRu: "Открыть консоль (демо)", labelEn: "Open console (demo)", href: "/console/" },
    ],
    [
      { labelRu: "Профиль на GitHub", labelEn: "GitHub profile", href: "https://github.com/veless222" },
    ],
  ],
  links: {
    consoleApp: "https://nordicore.ru/console/",
    agentDocs: "https://nordicore.ru/interfaces/",
    orchestratorHealth: "https://nordicore.ru/plant/",
    repo: "https://github.com/veless222",
    telegramChannel: "https://t.me/nordekor",
    maxChannel: "https://max.ru/channel_nordekor_ai",
    vkGroup: "https://vk.com/club243855461",
    dzenChannel: "https://dzen.ru/id/6b2ff1ac61ec6937aa0f4666",
    allChannels: "https://nordicore.ru/links/",
    contact: "mailto:hello@nordicore.ru",
  },
};
