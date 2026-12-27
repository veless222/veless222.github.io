/**
 * Nordecor plant brand inject — заголовки/почты без чужого вендора + P1.4 deep-link.
 * Витрина завода = Nordecor; ядро платформы = Nordicore.
 * Подключать после DOM: <script src=".../brand-inject.js" defer></script>
 *
 * Deep link: ?incident_id=inc_… → drawer facts + Open Console.
 * Config (опц.): window.NORDICORE_PLANT_CONFIG = { agentApiBase, consoleBase }
 * или brand.json рядом (fetch ./brand.json / /nordicore-brand/brand.json).
 */
(function () {
  "use strict";
  var REPLACEMENTS = [
    [/Opti[\s-]?Repair/gi, "Nordecor"],
    [/optirepair@[\w.-]+/gi, "agent@nordicore.ru"],
    [/support@opti[\w.-]*/gi, "agent@nordicore.ru"],
  ];

  var DEFAULT_AGENT = "http://127.0.0.1:8012";
  var DEFAULT_CONSOLE = "http://127.0.0.1:5173";

  function rewriteText(node) {
    if (!node || node.nodeType !== 3) return;
    var t = node.nodeValue;
    if (!t || t.trim().length < 3) return;
    var next = t;
    for (var i = 0; i < REPLACEMENTS.length; i++) {
      next = next.replace(REPLACEMENTS[i][0], REPLACEMENTS[i][1]);
    }
    if (next !== t) node.nodeValue = next;
  }

  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      var p = n.parentElement;
      if (!p) continue;
      var tag = p.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") continue;
      rewriteText(n);
    }
  }

  function ensureBadge() {
    if (document.querySelector(".nc-plant-brand-badge")) return;
    var host =
      document.querySelector("header") ||
      document.querySelector(".navbar") ||
      document.querySelector(".app-header") ||
      document.body;
    if (!host) return;
    var el = document.createElement("div");
    el.className = "nc-plant-brand-badge";
    el.setAttribute("aria-label", "Nordecor — смена под контролем");
    el.innerHTML =
      '<span class="nc-plant-brand-badge__mark" aria-hidden="true"></span>' +
      '<span class="nc-plant-brand-badge__name">Nordecor</span>' +
      '<span class="nc-plant-brand-badge__tag">· Смена под контролем</span>';
    host.insertBefore(el, host.firstChild);
  }

  function qsParam(name) {
    try {
      var u = new URL(window.location.href);
      var keys = [name, "incidentId", "incident"];
      if (name === "incident_id") {
        for (var i = 0; i < keys.length; i++) {
          var v = (u.searchParams.get(keys[i]) || "").trim();
          if (v) return v;
        }
      }
      return (u.searchParams.get(name) || "").trim();
    } catch (e) {
      return "";
    }
  }

  function cfg() {
    var w = window.NORDICORE_PLANT_CONFIG || {};
    var dl = w.incident_deep_link || w.incidentDeepLink || {};
    return {
      agentApiBase: String(
        dl.agent_api_base || dl.agentApiBase || w.agentApiBase || DEFAULT_AGENT
      ).replace(/\/$/, ""),
      consoleBase: String(
        dl.console_base || dl.consoleBase || w.consoleBase || DEFAULT_CONSOLE
      ).replace(/\/$/, ""),
    };
  }

  function loadBrandJson(cb) {
    var paths = ["./brand.json", "/nordicore-brand/brand.json"];
    var i = 0;
    function next() {
      if (i >= paths.length) {
        cb(null);
        return;
      }
      var p = paths[i++];
      fetch(p, { credentials: "omit" })
        .then(function (r) {
          if (!r.ok) throw new Error("skip");
          return r.json();
        })
        .then(function (j) {
          if (j && typeof j === "object") {
            window.NORDICORE_PLANT_CONFIG = Object.assign(
              {},
              window.NORDICORE_PLANT_CONFIG || {},
              {
                agentApiBase:
                  (j.incident_deep_link && j.incident_deep_link.agent_api_base) ||
                  undefined,
                consoleBase:
                  (j.incident_deep_link && j.incident_deep_link.console_base) ||
                  undefined,
                incident_deep_link: j.incident_deep_link,
              }
            );
            cb(j);
            return;
          }
          next();
        })
        .catch(next);
    }
    next();
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function vibLine(ctx) {
    if (!ctx || typeof ctx !== "object") return "—";
    var vib = ctx.vibration;
    if (!vib || typeof vib !== "object") return "—";
    if (vib.unavailable || vib.ok === false) return "unavailable";
    var cond = vib.condition || {};
    var ind = cond.indicators || {};
    return (cond.overall_severity || "?") + " · rms=" + (ind.rms_mm_s != null ? ind.rms_mm_s : "—");
  }

  function ensureDrawer() {
    var el = document.getElementById("nc-plant-incident-drawer");
    if (el) return el;
    el = document.createElement("aside");
    el.id = "nc-plant-incident-drawer";
    el.className = "nc-plant-incident-drawer";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "false");
    el.setAttribute("aria-label", "Industrial incident");
    el.hidden = true;
    el.innerHTML =
      '<div class="nc-plant-incident-drawer__head">' +
      '<strong>Nordecor · Incident</strong>' +
      '<button type="button" class="nc-plant-incident-drawer__close" aria-label="Закрыть">×</button>' +
      "</div>" +
      '<div class="nc-plant-incident-drawer__body" id="nc-plant-incident-body">Загрузка…</div>' +
      '<div class="nc-plant-incident-drawer__foot" id="nc-plant-incident-foot"></div>';
    document.body.appendChild(el);
    el.querySelector(".nc-plant-incident-drawer__close").addEventListener("click", function () {
      el.hidden = true;
    });
    return el;
  }

  function renderIncident(incidentId, payload, errMsg) {
    var drawer = ensureDrawer();
    var body = document.getElementById("nc-plant-incident-body");
    var foot = document.getElementById("nc-plant-incident-foot");
    var c = cfg();
    var consoleUrl =
      c.consoleBase +
      "/workspace?incident_id=" +
      encodeURIComponent(incidentId) +
      "#nc-section-industrial-incident";

    foot.innerHTML =
      '<a class="nc-plant-incident-drawer__cta" href="' +
      esc(consoleUrl) +
      '" target="_blank" rel="noopener noreferrer">Открыть IncidentCard в Nordicore Console</a>';

    if (errMsg) {
      body.innerHTML =
        "<p class=\"nc-plant-incident-drawer__err\">" +
        esc(errMsg) +
        "</p>" +
        "<p>incident_id: <code>" +
        esc(incidentId) +
        "</code></p>" +
        "<p class=\"nc-plant-incident-drawer__muted\">Можно открыть карточку в консоли по кнопке ниже.</p>";
      drawer.hidden = false;
      return;
    }

    var inc = (payload && payload.incident) || payload || {};
    var ctx = inc.context || {};
    var ticket = (inc.execution && inc.execution.ticket_id) || "—";
    body.innerHTML =
      "<dl class=\"nc-plant-incident-drawer__facts\">" +
      "<div><dt>incident_id</dt><dd><code>" +
      esc(inc.incident_id || incidentId) +
      "</code></dd></div>" +
      "<div><dt>trace_id</dt><dd><code>" +
      esc(inc.trace_id || "—") +
      "</code></dd></div>" +
      "<div><dt>asset</dt><dd>" +
      esc(inc.asset_id || "—") +
      "</dd></div>" +
      "<div><dt>severity / status</dt><dd>" +
      esc(inc.severity || "—") +
      " · " +
      esc(inc.status || "—") +
      "</dd></div>" +
      "<div><dt>ticket_id</dt><dd>" +
      esc(ticket) +
      "</dd></div>" +
      "<div><dt>message</dt><dd>" +
      esc(inc.message || "—") +
      "</dd></div>" +
      "<div><dt>vibration</dt><dd>" +
      esc(vibLine(ctx)) +
      "</dd></div>" +
      "</dl>";
    drawer.hidden = false;
  }

  function fetchIncident(incidentId) {
    var c = cfg();
    var url =
      c.agentApiBase +
      "/api/integrations/industrial-incident/v0/" +
      encodeURIComponent(incidentId);
    renderIncident(incidentId, null, null);
    document.getElementById("nc-plant-incident-body").textContent = "Загрузка…";
    fetch(url, { credentials: "omit", headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        renderIncident(incidentId, data, null);
      })
      .catch(function (e) {
        renderIncident(
          incidentId,
          null,
          "Не удалось загрузить с Agent API (" +
            (e && e.message ? e.message : "error") +
            "). Проверьте CORS / " +
            c.agentApiBase
        );
      });
  }

  function handleIncidentDeepLink() {
    var id = qsParam("incident_id");
    if (!id) return;
    loadBrandJson(function () {
      fetchIncident(id);
    });
  }

  function run() {
    try {
      document.title = (document.title || "")
        .replace(/Opti[\s-]?Repair/gi, "Nordecor")
        .replace(/^$/, "Nordecor · Смена под контролем");
      if (!/Nordecor/i.test(document.title)) {
        document.title = "Nordecor · Смена под контролем";
      }
      walk(document.body);
      ensureBadge();
      handleIncidentDeepLink();
    } catch (e) {
      /* ignore */
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
