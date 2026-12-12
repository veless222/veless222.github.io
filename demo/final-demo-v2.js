'use strict';
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const root = document.documentElement;
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
  };

  const state = {
    theme: store.get('nc-theme') || 'dark',
    motion: store.get('nc-motion') ? store.get('nc-motion') === 'on' : !reducedMotion.matches,
    timers: [],
    simMin: 9 * 60 + 48,
    demoSeconds: 0,
    last: 0,
  };

  // ---------- settings ----------
  const themeToggle = $('#themeToggle');
  const motionToggle = $('#motionToggle');
  const themeLabel = $('#themeLabel');
  const motionLabel = $('#motionLabel');
  const metaTheme = $('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (metaTheme) metaTheme.content = theme === 'light' ? '#EEF3F8' : '#070C14';
    if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    if (themeLabel) themeLabel.textContent = theme === 'light' ? '☀ light' : '☾ dark';
  }

  function applyMotion(on) {
    body.classList.toggle('no-motion', !on);
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(on));
      motionToggle.setAttribute('aria-label', on ? 'Остановить анимации' : 'Включить анимации');
    }
    if (motionLabel) motionLabel.textContent = on ? 'motion: on' : 'motion: off';
    if (on) startTimers(); else stopTimers();
  }

  function setTheme(next) {
    const apply = () => {
      state.theme = next;
      applyTheme(next);
      store.set('nc-theme', next);
    };
    if (typeof document.startViewTransition === 'function' && !reducedMotion.matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  function setMotion(next) {
    state.motion = next;
    applyMotion(next);
    store.set('nc-motion', next ? 'on' : 'off');
  }

  themeToggle?.addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  motionToggle?.addEventListener('click', () => setMotion(!state.motion));

  // Keyboard shortcuts: T theme, M motion. Ignore while typing.
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === 't' || e.key === 'T') setTheme(state.theme === 'dark' ? 'light' : 'dark');
    if (e.key === 'm' || e.key === 'M') setMotion(!state.motion);
  });

  // ---------- toast ----------
  let toastTimer = 0;
  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  // ---------- particles ----------
  (function particles() {
    const host = $('#particles');
    if (!host) return;
    for (let i = 0; i < 12; i += 1) {
      const dot = document.createElement('i');
      dot.style.left = `${Math.random() * 100}%`;
      dot.style.top = `${60 + Math.random() * 40}%`;
      dot.style.animationDuration = `${5 + Math.random() * 7}s`;
      dot.style.animationDelay = `${-Math.random() * 8}s`;
      host.appendChild(dot);
    }
  })();

  // ---------- copy / approval ----------
  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fall through */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }

  $('#copyDigest')?.addEventListener('click', async (e) => {
    const value = e.currentTarget.dataset.copy || '';
    const ok = await copyText(value);
    toast(ok ? 'digest скопирован' : 'не удалось скопировать digest');
  });

  document.querySelectorAll('[data-approve]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.approve;
      toast(kind === 'allow' ? 'Allow once: отправлено в authority (demo)' : 'Reject: отправлено в authority (demo)');
    });
  });

  // ---------- live simulation ----------
  const nodes = {
    now: $('#now'), fill: $('#fill'), risk: $('#risk'), dot: $('#dot'), remain: $('#remain'),
    north: $('#north'), sync: $('#sync'), sync2: $('#sync2'), mtta: $('#mtta'), mtta2: $('#mtta2'),
    handCount: $('#handCount'), handBar: $('#handBar'), expiry: $('#expiry'), riskVal: $('#riskVal'),
    spark: $('#spark'), feed: $('#feed'),
  };

  function fmt(n) { return String(n).padStart(2, '0'); }

  function updateShift() {
    const cur = state.simMin;
    const hh = fmt(Math.floor(cur / 60) % 24);
    const mm = fmt(Math.floor(cur % 60));
    if (nodes.now) nodes.now.textContent = `${hh}:${mm}`;
    const pct = Math.min(100, Math.max(0, ((cur - 6 * 60) / (8 * 60)) * 100));
    if (nodes.dot) nodes.dot.style.left = `${pct}%`;
    if (nodes.fill) nodes.fill.style.width = `${pct}%`;
    if (nodes.risk) nodes.risk.style.left = `${Math.min(94, pct + 16)}%`;
    const left = 14 * 60 - cur;
    if (nodes.remain) nodes.remain.textContent = `${Math.floor(left / 60)} ч ${fmt(Math.floor(left % 60))} мин`;
    const hleft = Math.max(0, 18 - Math.floor(state.demoSeconds / 90));
    if (nodes.handCount) nodes.handCount.textContent = `через ${hleft} мин`;
    if (nodes.handBar) nodes.handBar.style.width = `${Math.min(100, (hleft / 18) * 100)}%`;
    if (nodes.expiry) {
      const e = Math.max(0, 299 - Math.floor(state.demoSeconds));
      nodes.expiry.textContent = `${fmt(Math.floor(e / 60))}:${fmt(e % 60)}`;
    }
    if (nodes.north) {
      nodes.north.setAttribute('aria-label', `Ось смены 06:00–14:00, сейчас ${hh}:${mm}, прошло ${Math.round(pct)} процентов`);
    }
  }

  function step() {
    if (!state.motion || document.hidden) return;
    const now = performance.now();
    const dt = state.last ? Math.min(0.5, (now - state.last) / 1000) : 0;
    state.last = now;
    state.demoSeconds += dt;
    state.simMin += dt / 1.4; // 1 shift minute per 1.4s
    if (state.simMin > 14 * 60) state.simMin = 6 * 60; // loop demo
    updateShift();
  }

  function updateSync() {
    if (!state.motion || document.hidden) return;
    const s = Math.floor(state.demoSeconds) % 9;
    if (nodes.sync) nodes.sync.textContent = s;
    if (nodes.sync2) nodes.sync2.textContent = s;
  }

  function updateRisk() {
    if (!state.motion || document.hidden) return;
    const v = Math.min(0.4, Math.max(0.24, 0.32 + (Math.random() - 0.5) * 0.06));
    if (nodes.riskVal) nodes.riskVal.textContent = v.toFixed(2);
  }

  function updateSpark() {
    if (!state.motion || document.hidden || !nodes.spark) return;
    let d = `M0 ${(14 + Math.random() * 8).toFixed(0)}`;
    for (let x = 12; x <= 240; x += 12) d += ` L${x} ${(6 + Math.random() * 16).toFixed(0)}`;
    nodes.spark.setAttribute('d', d);
  }

  const feedPool = [
    ['08:24', 'проверка датчика B запущена', 'read'],
    ['08:27', 'evidence verified · 4bdcf9…', 'VZOR'],
    ['08:31', 'оператор принял смену', 'handover'],
    ['08:34', 'KAL: цитата п.4.2', 'KAL'],
    ['08:38', 'риск-скор 0.32', 'SDL'],
  ];
  let feedIndex = 0;
  function addEvent() {
    if (!state.motion || document.hidden || !nodes.feed) return;
    const [time, text, src] = feedPool[feedIndex % feedPool.length];
    feedIndex += 1;
    const li = document.createElement('li');
    li.className = 'is-new';
    const t = document.createElement('time');
    t.textContent = time;
    const span = document.createElement('span');
    span.textContent = text;
    const source = document.createElement('span');
    source.className = 'src';
    source.textContent = src;
    li.append(t, span, source);
    nodes.feed.prepend(li);
    while (nodes.feed.children.length > 4) nodes.feed.lastElementChild.remove();
  }

  function startTimers() {
    if (state.timers.length) return;
    state.last = performance.now();
    state.timers.push(
      window.setInterval(step, 180),
      window.setInterval(updateSync, 1000),
      window.setInterval(updateRisk, 2200),
      window.setInterval(updateSpark, 1500),
      window.setInterval(addEvent, 7000),
    );
  }

  function stopTimers() {
    state.timers.forEach((id) => clearInterval(id));
    state.timers = [];
  }

  // pause when tab hidden; resume on visibility if motion allowed
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTimers();
    else if (state.motion) startTimers();
  });

  // react to OS preference changes when the user has no explicit choice
  reducedMotion.addEventListener?.('change', (e) => {
    if (!store.get('nc-motion')) { state.motion = !e.matches; applyMotion(state.motion); }
  });

  // ---------- init ----------
  applyTheme(state.theme);
  applyMotion(state.motion);
  updateShift();
  updateSync();
})();
