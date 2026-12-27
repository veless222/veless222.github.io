(function () {
  "use strict";

  var STORAGE_KEY = "nordicore_vitrine_lang";
  var THEME_STORAGE_KEY = "nordicore_vitrine_theme";

  function cfg() {
    return window.NORDICORE_SITE || {};
  }

  function bundle(lang) {
    return (window.NORDICORE_I18N || {})[lang] || {};
  }

  function t(lang, key) {
    return bundle(lang)[key];
  }

  /** Скринридер: в режиме «Оба» — RU + EN, иначе одна локаль */
  function tAria(mode, key) {
    if (mode === "both") {
      return t("ru", key) + " · " + t("en", key);
    }
    return mode === "en" ? t("en", key) : t("ru", key);
  }

  function cardsFor(lang) {
    return bundle(lang).cards || [];
  }

  function detectBrowserLang() {
    var n = (navigator.language || "ru").toLowerCase();
    return n.indexOf("en") === 0 ? "en" : "ru";
  }

  /** SEO / share: ?lang= · /en/ · data-vitrine-default-lang (сильнее localStorage). */
  function pathLangHint() {
    try {
      var q = new URLSearchParams(window.location.search || "").get("lang");
      if (q === "ru" || q === "en" || q === "both") return q;
    } catch (e) {}
    var path = (window.location.pathname || "").replace(/\/+$/, "");
    if (/\/en$/i.test(path)) return "en";
    var d = (document.documentElement.getAttribute("data-vitrine-default-lang") || "")
      .trim()
      .toLowerCase();
    if (d === "ru" || d === "en" || d === "both") return d;
    return "";
  }

  function getLangMode() {
    var hint = pathLangHint();
    if (hint) return hint;
    var saved = "";
    try {
      saved = (localStorage.getItem(STORAGE_KEY) || "").trim();
    } catch (e) {}
    if (saved === "ru" || saved === "en" || saved === "both") return saved;
    var d = (cfg().defaultLangMode || "").trim().toLowerCase();
    if (d === "ru" || d === "en") return d;
    if (d === "both") return detectBrowserLang();
    return detectBrowserLang();
  }

  function withUtm(href, ctaId) {
    if (!href || href.indexOf("mailto:") === 0) return href;
    try {
      var u = new URL(href, window.location.href);
      if (!u.searchParams.has("utm_source")) {
        u.searchParams.set("utm_source", "vitrine");
        u.searchParams.set("utm_medium", "cta");
        u.searchParams.set("utm_campaign", ctaId || "landing");
      }
      return u.toString();
    } catch (e) {
      return href;
    }
  }

  function trackCta(ctaId, href) {
    var payload = JSON.stringify({
      t: "cta",
      id: ctaId || "unknown",
      href: href || "",
      ts: Date.now(),
      path: window.location.pathname || "",
    });
    var ep = (cfg().analyticsEndpoint || "").trim();
    if (ep && typeof navigator.sendBeacon === "function") {
      try {
        navigator.sendBeacon(ep, new Blob([payload], { type: "application/json" }));
      } catch (e) {}
    }
    try {
      var key = "nordicore_vitrine_cta";
      var q = JSON.parse(localStorage.getItem(key) || "[]");
      if (!Array.isArray(q)) q = [];
      q.push({ id: ctaId, href: href, ts: Date.now() });
      localStorage.setItem(key, JSON.stringify(q.slice(-40)));
    } catch (e) {}
  }

  function wireCta(anchor, ctaId) {
    if (!anchor) return;
    anchor.setAttribute("data-cta", ctaId || "cta");
  }

  var ctaDelegationBound = false;
  function bindCtaDelegation() {
    if (ctaDelegationBound) return;
    ctaDelegationBound = true;
    document.addEventListener(
      "click",
      function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var a = t.closest("a[data-cta]");
        if (!a) return;
        trackCta(a.getAttribute("data-cta") || "cta", a.href);
      },
      true
    );
  }

  function setLangMode(mode) {
    if (mode !== "ru" && mode !== "en" && mode !== "both") return;
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) {}
    render(mode);
  }

  function getTheme() {
    try {
      var s = (localStorage.getItem(THEME_STORAGE_KEY) || "").trim();
      if (s === "light" || s === "dark") return s;
    } catch (e) {}
    return "dark";
  }

  /** Сброс анимации заголовка без element.style (CSP без style unsafe-inline). */
  function refreshTitleInk() {
    var h = document.getElementById("headline");
    if (!h) return;
    h.classList.add("title-ink--frozen");
    void h.offsetWidth;
    h.classList.remove("title-ink--frozen");
  }

  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === "light") {
      root.setAttribute("data-color-mode", "light");
    } else {
      root.removeAttribute("data-color-mode");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", mode === "light" ? "#d4e7f5" : "#070b10");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (e) {}
    refreshTitleInk();
  }

  function setTheme(mode) {
    applyTheme(mode);
    render(getLangMode());
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {
      return false;
    }
  }

  /** Первый рендер без VT (нет «старого» кадра); дальше — нативный View Transitions API при поддержке */
  var vitrineFirstRender = true;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  /** Для mode both — два span; иначе одна строка */
  function fillBilingual(node, mode, ruKey, enKey) {
    var ru = t("ru", ruKey);
    var en = t("en", enKey);
    node.textContent = "";
    if (mode === "ru") {
      node.textContent = ru;
      return;
    }
    if (mode === "en") {
      node.textContent = en;
      return;
    }
    var a = document.createElement("span");
    a.className = "biline biline-ru";
    a.textContent = ru;
    var b = document.createElement("span");
    b.className = "biline biline-en";
    b.textContent = en;
    node.appendChild(a);
    node.appendChild(b);
  }

  /** Как fillBilingual, но для произвольных строк (карточки, ссылки) */
  function fillBilingualText(node, mode, ruText, enText) {
    node.textContent = "";
    if (mode === "ru") {
      node.textContent = ruText;
      return;
    }
    if (mode === "en") {
      node.textContent = enText;
      return;
    }
    var a = document.createElement("span");
    a.className = "biline biline-ru";
    a.textContent = ruText;
    var b = document.createElement("span");
    b.className = "biline biline-en";
    b.textContent = enText;
    node.appendChild(a);
    node.appendChild(b);
  }

  function setHeading(slotId, mode, ruKey, enKey, labelId) {
    var slot = $(slotId);
    slot.innerHTML = "";
    var h2 = document.createElement("h2");
    h2.className = "section-title";
    if (labelId) h2.id = labelId;
    fillBilingual(h2, mode, ruKey, enKey);
    slot.appendChild(h2);
  }

  function buildLangSwitcher(current) {
    var nav = document.createElement("div");
    nav.className = "lang-switch";
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", "Language / Язык");

    var label = document.createElement("span");
    label.className = "lang-switch-label";
    label.innerHTML =
      '<span class="biline biline-ru">' +
      escapeHtml(t("ru", "langLabel")) +
      '</span><span class="biline biline-en">' +
      escapeHtml(t("en", "langLabel")) +
      "</span>";
    nav.appendChild(label);

    function makeBtn(mode, text) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang-btn" + (current === mode ? " is-active" : "");
      b.setAttribute("aria-pressed", current === mode ? "true" : "false");
      b.textContent = text;
      b.addEventListener("click", function () {
        setLangMode(mode);
      });
      return b;
    }

    nav.appendChild(makeBtn("ru", t("ru", "langRu")));
    nav.appendChild(makeBtn("en", t("en", "langEn")));
    var bothBtn = makeBtn(
      "both",
      t("ru", "langBoth") + " · " + t("en", "langBoth")
    );
    bothBtn.classList.add("lang-btn--both");
    nav.appendChild(bothBtn);
    return nav;
  }

  function buildThemeSwitcher(currentTheme, langMode) {
    var nav = document.createElement("div");
    nav.className = "theme-switch";
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", tAria(langMode, "themeAria"));

    function themeTitle(themeMode) {
      var key = themeMode === "dark" ? "themeDark" : "themeLight";
      if (langMode === "both") {
        return t("ru", key) + " · " + t("en", key);
      }
      return t(langMode, key);
    }

    function themeLetter(themeMode) {
      if (langMode === "both") {
        return themeMode === "dark" ? "D" : "L";
      }
      return langMode === "en"
        ? themeMode === "dark" ? "D" : "L"
        : themeMode === "dark" ? "Т" : "М";
    }

    function makeBtn(themeMode) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "theme-btn-square" + (currentTheme === themeMode ? " is-active" : "");
      b.setAttribute("aria-pressed", currentTheme === themeMode ? "true" : "false");
      var title = themeTitle(themeMode);
      b.setAttribute("aria-label", title);
      b.setAttribute("title", title);
      b.textContent = themeLetter(themeMode);
      b.addEventListener("click", function () {
        setTheme(themeMode);
      });
      return b;
    }

    nav.appendChild(makeBtn("dark"));
    nav.appendChild(makeBtn("light"));
    return nav;
  }

  function renderImpl(mode) {
    var c = cfg();
    var brand = c.brand || "NORDICORE";
    document.documentElement.lang =
      mode === "both" ? "mul" : mode === "en" ? "en" : "ru";

    var meta = document.querySelector('meta[name="description"]');
    var metaDesc = "";
    if (meta) {
      if (mode === "both") {
        metaDesc = t("ru", "metaDescription") + " · " + t("en", "metaDescription");
      } else {
        metaDesc = t(mode, "metaDescription");
      }
      meta.setAttribute("content", metaDesc);
    }
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && metaDesc) ogDesc.setAttribute("content", metaDesc);

    document.title = brand;
    $("headline").textContent = brand;
    $("footer-brand").textContent = brand;

    $("header-top").innerHTML = "";
    var headerControls = document.createElement("div");
    headerControls.className = "header-controls";
    headerControls.appendChild(buildLangSwitcher(mode));
    headerControls.appendChild(buildThemeSwitcher(getTheme(), mode));
    $("header-top").appendChild(headerControls);

    fillBilingual($("badge"), mode, "badge", "badge");
    fillBilingual($("tagline"), mode, "tagline", "tagline");

    var actions = $("actions");
    actions.innerHTML = "";
    if (c.primaryCta && c.primaryCta.href) {
      var a = document.createElement("a");
      a.className = "btn btn-primary";
      var pId = c.primaryCta.ctaId || "primary_console";
      a.href = withUtm(c.primaryCta.href, pId);
      var pHost = (function (h) {
        try {
          return new URL(h).hostname;
        } catch (e) {
          return "";
        }
      })(c.primaryCta.href);
      if (pHost && pHost !== window.location.hostname) {
        a.rel = "noopener noreferrer";
        a.target = "_blank";
      } else {
        a.rel = "noopener";
      }
      a.setAttribute("aria-label", tAria(mode, "primaryCtaAria"));
      fillBilingual(a, mode, "primaryCta", "primaryCta");
      wireCta(a, pId);
      actions.appendChild(a);
    }
    if (c.secondaryCta && c.secondaryCta.href) {
      var b = document.createElement("a");
      b.className = "btn btn-ghost";
      var sId = c.secondaryCta.ctaId || "secondary_api_health";
      b.href = withUtm(c.secondaryCta.href, sId);
      var sHost = (function (h) {
        try {
          return new URL(h).hostname;
        } catch (e) {
          return "";
        }
      })(c.secondaryCta.href);
      if (sHost && sHost !== window.location.hostname) {
        b.rel = "noopener noreferrer";
        b.target = "_blank";
      } else {
        b.rel = "noopener";
      }
      b.setAttribute("aria-label", tAria(mode, "secondaryCtaAria"));
      fillBilingual(b, mode, "secondaryCta", "secondaryCta");
      wireCta(b, sId);
      actions.appendChild(b);
    }

    setHeading("features-heading", mode, "featuresTitle", "featuresTitle", "features-heading-label");
    setHeading("links-heading", mode, "linksTitle", "linksTitle", "links-heading-label");

    var ruCards = cardsFor("ru");
    var enCards = cardsFor("en");
    var cardsRoot = $("feature-cards");
    cardsRoot.innerHTML = "";
    for (var i = 0; i < ruCards.length; i++) {
      var card = document.createElement("article");
      card.className = "card";
      card.setAttribute("role", "listitem");
      var h3 = document.createElement("h3");
      var p = document.createElement("p");
      var en = enCards[i] || ruCards[i];
      if (mode === "both") {
        fillBilingualText(h3, mode, ruCards[i].title, en.title);
        fillBilingualText(p, mode, ruCards[i].body, en.body);
      } else if (mode === "en") {
        h3.textContent = en.title;
        p.textContent = en.body;
      } else {
        h3.textContent = ruCards[i].title;
        p.textContent = ruCards[i].body;
      }
      card.appendChild(h3);
      card.appendChild(p);

      var linkRows = c.cardLinkRows || [];
      var row = linkRows[i] || [];
      if (row.length) {
        var linksWrap = document.createElement("div");
        linksWrap.className = "card__links";
        for (var j = 0; j < row.length; j++) {
          var item = row[j];
          if (!item || !item.href) continue;
          var lk = document.createElement("a");
          lk.className = "card__link";
          var cardCta = item.ctaId || "card_" + i + "_" + j;
          lk.href = withUtm(item.href, cardCta);
          try {
            var lh = new URL(item.href, window.location.href).hostname;
            if (lh && lh !== window.location.hostname) {
              lk.target = "_blank";
              lk.rel = "noopener noreferrer";
            } else {
              lk.rel = "noopener";
            }
          } catch (e2) {
            lk.rel = "noopener";
          }
          var lr = item.labelRu || item.label || "";
          var le = item.labelEn || item.label || lr;
          if (mode === "both") {
            fillBilingualText(lk, mode, lr, le);
          } else if (mode === "en") {
            lk.textContent = le;
          } else {
            lk.textContent = lr;
          }
          wireCta(lk, cardCta);
          linksWrap.appendChild(lk);
        }
        if (linksWrap.childNodes.length) {
          card.appendChild(linksWrap);
        }
      }

      cardsRoot.appendChild(card);
    }

    var L = c.links || {};
    var linkParts = [];
    function pushLink(ruLabel, enLabel, url) {
      if (!url) return;
      var node = document.createElement("a");
      node.href = url;
      try {
        var h = new URL(url, window.location.href).hostname;
        if (h && h !== window.location.hostname) {
          node.target = "_blank";
          node.rel = "noopener noreferrer";
        } else {
          node.rel = "noopener";
        }
      } catch (e) {
        node.rel = "noopener";
      }
      fillBilingualText(node, mode, ruLabel, enLabel);
      linkParts.push(node);
    }
    pushLink(t("ru", "linkConsole"), t("en", "linkConsole"), L.consoleApp);
    pushLink(t("ru", "linkAgentDocs"), t("en", "linkAgentDocs"), L.agentDocs);
    pushLink(t("ru", "linkOrchestratorReady"), t("en", "linkOrchestratorReady"), L.orchestratorHealth);
    pushLink(t("ru", "linkRepo"), t("en", "linkRepo"), L.repo);
    pushLink(t("ru", "linkTelegram"), t("en", "linkTelegram"), L.telegramChannel);
    pushLink(t("ru", "linkMax"), t("en", "linkMax"), L.maxChannel);
    pushLink(t("ru", "linkVk"), t("en", "linkVk"), L.vkGroup);
    pushLink(t("ru", "linkDzen"), t("en", "linkDzen"), L.dzenChannel);
    pushLink(t("ru", "linkAllChannels"), t("en", "linkAllChannels"), L.allChannels);

    var linksEl = $("links");
    linksEl.setAttribute("aria-label", tAria(mode, "linksNavLabel"));
    linksEl.innerHTML = "";
    linkParts.forEach(function (node, i) {
      linksEl.appendChild(node);
      if (i < linkParts.length - 1) {
        var sep = document.createElement("span");
        sep.className = "links-sep";
        sep.textContent = "·";
        linksEl.appendChild(sep);
      }
    });

    var hint = $("variant-note");
    hint.innerHTML = "";
    var strong = document.createElement("strong");
    fillBilingual(strong, mode, "domainHintTitle", "domainHintTitle");
    hint.appendChild(strong);
    var br = document.createElement("br");
    hint.appendChild(br);
    var span = document.createElement("span");
    fillBilingual(span, mode, "domainHintBody", "domainHintBody");
    hint.appendChild(span);

    var fc = $("footer-contact");
    fc.classList.remove("is-inert");
    if (L.contact) {
      fc.href = L.contact;
      var mailRu = t("ru", "footerContactMail");
      var mailEn = t("en", "footerContactMail");
      var conRu = t("ru", "footerContact");
      var conEn = t("en", "footerContact");
      if (mode === "both") {
        if (L.contact.startsWith("mailto:")) {
          fillBilingualText(fc, mode, mailRu, mailEn);
        } else {
          fillBilingualText(fc, mode, conRu, conEn);
        }
      } else {
        fc.textContent =
          mode === "en"
            ? L.contact.startsWith("mailto:") ? mailEn : conEn
            : L.contact.startsWith("mailto:") ? mailRu : conRu;
      }
      wireCta(fc, "footer_contact");
    } else {
      fc.removeAttribute("href");
      fillBilingual(fc, mode, "footerContact", "footerContact");
      fc.classList.add("is-inert");
    }

    document.body.classList.remove("lang-ru", "lang-en", "lang-both");
    if (mode === "both") {
      document.body.classList.add("lang-both");
    } else {
      document.body.classList.add(mode === "en" ? "lang-en" : "lang-ru");
    }
  }

  function render(mode) {
    var run = function () {
      renderImpl(mode);
    };
    if (vitrineFirstRender) {
      vitrineFirstRender = false;
      run();
      return;
    }
    if (
      typeof document.startViewTransition === "function" &&
      !prefersReducedMotion()
    ) {
      document.startViewTransition(run);
    } else {
      run();
    }
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    // /en/ → parent scope so one SW covers whole vitrine mount.
    var path = (window.location.pathname || "").replace(/\/+$/, "");
    var underEn = /\/en$/i.test(path);
    var prefix = underEn ? "../" : "./";
    navigator.serviceWorker
      .register(prefix + "sw.js", { scope: prefix })
      .catch(function () {});
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindCtaDelegation();
    applyTheme(getTheme());
    render(getLangMode());
    registerServiceWorker();
  });
})();
